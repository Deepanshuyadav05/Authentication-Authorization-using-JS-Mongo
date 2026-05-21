import User from "./auth.model.js";
import ApiError from "./../../common/utils/api-error.js";
import bcrypt from "bcryptjs";
import crypto from "crypto";
import {
    generateAccessToken,
    generateRefreshToken,
    generateSecureTokenPair,
    verifyRefreshToken
} from "./../../common/utils/jwt.utils.js";
import {sendVerificationEmail, sendResetPasswordEmail} from "../../common/config/email.js";
import * as fs from "node:fs";
import imagekit from "../../common/config/imageKit.js";


//utilities
const hashedTokenUtil = (token) => crypto.createHash('sha256').update(token).digest('hex')


//REGISTER / SIGNUP
const register = async ({name, email, password, role}) => {
    console.log("Received userData:")
    const isExisting = await User.findOne({email})

    if(isExisting){
        throw ApiError.conflict("User with this email already exists")
    }

    //hash the password
    const hashedPassword = await bcrypt.hash(password, 12);

    //create Verification token
    const {rawToken, hashedToken} = generateSecureTokenPair()

    //create user in DB
    const user = await User.create({
        name,
        email,
        role,
        password: hashedPassword,
        verificationToken: hashedToken
    })

    const verificationEmailUrl = `http://localhost:4000/api/auth/verify-email/${rawToken}`;

    //send email
    try {
        await sendVerificationEmail(email, verificationEmailUrl)
        console.log("Email sent successfully");
    }catch (error) {
        //if email is failed to send then rollback means delete the user from DB
        await User.findByIdAndDelete(user._id) //DB give id to every user
        console.error("Email failed, rolling back user creation:", error);
        throw new ApiError.internalServerError("Registration failed because the verification email could not be sent. Please try again.");
    }
    //normalize the object and send a response
    // const { password, ...safeUser } = user.toObject()
    // return safeUser
    const userObj = user.toObject()
    delete userObj.password
    return userObj
}


//EMAIL VERIFICATION
const verifyEmail = async (token) => {

    //if the incoming token is undefined or empty
    if (!token) {
        throw ApiError.badRequest("Token is required");
    }

    //hash the raw token of the email to match it with the hashed token in the DB to get the user
    const hashedToken = hashedTokenUtil(token);

    //check user in the DB
    const user = await User.findOne({ verificationToken:hashedToken })

    //if user not found
    if(!user){
        throw ApiError.unauthorized("Invalid or expired verification token")
    }

    //does user already verified check
    if(user.isVerified){
        throw ApiError.conflict("Email already verified")
    }

    //update fields in user schema
    user.isVerified = true;
    user.verificationToken = null;   //dont need to select the 'verificationToken' as we are just writting this not reading/using it

    //save the updates in DB
    await user.save()

    //send response
    return { message: "Email verified successfully" };

}


//LOGIN
const login = async ({email, password}) => {
    const user = await User.findOne({email}).select("+password");
    if(!user){
        throw ApiError.unauthorizedRequest("Invalid email or password")
    }

    //compare incoming password (in model layer)
    const isMatched = await user.comparePassword(password)
    if(!isMatched){
        throw ApiError.unauthorizedRequest("Invalid password")
    }

    //check if a user email is verified or not
    /*if(!user.isVerified){
        throw ApiError.forbidden("verify your email before login")
    }*/

    //generate refresh and access token
    const refreshToken = generateRefreshToken({id: user._id})
    const accessToken = generateAccessToken({id: user._id})

    //store hashed refreshToken in DB
    user.refreshToken = hashedTokenUtil(refreshToken)
    await user.save({validateBeforeSave:false})

    const userObj = user.toObject()
    delete userObj.password
    delete userObj.refreshToken

    return {user: userObj, accessToken, refreshToken} //The client needs the unhashed version of refreshToken to send back in future requests, else the user won't be able to refresh their session.


}


// REFRESH THE TOKENS
const refresh = async (token) => {

    //check if we receive the token or not
    if(!token){
        throw ApiError.unauthorizedRequest("Refresh token is missing")
    }

    //verify the token that if the token is created using our SECRET or not
    const decoded = verifyRefreshToken(token)

    //find user using the id we passed in the payload of token
    const user = await User.findById(decoded.id).select("+refreshToken")
    if(!user){
        throw ApiError.unauthorizedRequest("User not found")
    }

    //check if the token matches our hashed token in DB
    if(user.refreshToken !== hashedTokenUtil(token)){
        throw ApiError.badRequest("invalid refresh token")
    }

    //create new access and refresh token
    const accessToken = generateAccessToken({id: user._id})
    const refreshToken = generateRefreshToken({id: user._id})

    //hash the refresh token to save in DB
    user.refreshToken = hashedTokenUtil(refreshToken)
    await user.save({validateBeforeSave: false})

    const userObj = user.toObject()
    delete userObj.password
    delete userObj.refreshToken

    return {user: userObj, accessToken, refreshToken}


}


//FORGOT PASSWORD
const forgotPassword = async (email) => {
    //find user with the email
    const user = await User.findOne({email}).select("+resetPasswordToken +resetPasswordTokenExpires")
    if (!user) throw new ApiError.notFound("no account with this email")

    //create a reset password token
    const {rawToken, hashedToken} = generateSecureTokenPair()

    //Set the HASHED token and Expiry in DB
    user.resetPasswordToken = hashedToken
    user.resetPasswordTokenExpires = Date.now() +  15 * 60 * 1000   //15min

    //save changes in DB
    await user.save({ validateBeforeSave: false });

    const resetPasswordUrl = `http://localhost:4000/api/auth/reset-password/${rawToken}`;

    //send reset password email
    await sendResetPasswordEmail(email, resetPasswordUrl)

    console.log("Email sent successfully");

    return { message: "Password reset email sent" };

}


//RESET PASSWORD
const resetPassword = async (token, newPassword) => {
    if (!(token && newPassword)) throw ApiError.badRequest("Token and new password are required");

    const hashedToken = hashedTokenUtil(token);

    // 2. Find user with a valid, non-expired token
    const user = await User.findOne({
        resetPasswordToken: hashedToken,
        //$gt: This is a MongoDB operator that stands for "Greater Than."
        resetPasswordTokenExpires: { $gt: Date.now() }
    }).select(" +password +resetPasswordToken +resetPasswordTokenExpires ");



    if (!user) {
        throw ApiError.badRequest("Token is invalid or has expired");
    }

    // 3. Set the new password
    // Your Mongoose 'pre-save' hook will handle the bcrypt hashing
    user.password = newPassword;

    // 4. Burn the token fields
    user.resetPasswordToken = undefined;
    user.resetPasswordTokenExpires = undefined;

    // 5. Save and return
    await user.save();

    return { message: "Password reset successful" };

}


//LOGOUT
const logout = async (userId) => {
    // 1. Find the user and remove the refresh token hash
    const user = await User.findByIdAndUpdate(
        userId,
        //null vs undefined in MongoDB
        // null keep the field just remove the value
        //undefined removes the field directly
        //so always use null to remove refresh token as it maintain consistency in schema
        //mean if u use undefined then some user will have refreshToken field and some will not that will be inconsistent
        { refreshToken: null },
    );

    if (!user) {
        throw ApiError.unauthorized("User not found or already logged out");
    }
    return { success: true };
}

//GET ME
const getMe = async (userId) => {
    const user = await User.findById(userId)
    if(!user) throw ApiError.notFound("user not found")

    return user
}


//AVATAR UPLOAD
const uploadAvatar = async (userId, file) => {
    try {
        const fileStream = fs.createReadStream(file.path)
        const uploadResponse = await imagekit.files.upload({
            file: fileStream,
            fileName: file.filename,
            folder: "/user-avatars"  //folder in imagekit
        })
        await User.findByIdAndUpdate(
            userId,
            {avatar: uploadResponse.url},   //save the url in DB
            {new: true})  //The { new: true } option is a specific flag used in Mongoose's update queries (like findByIdAndUpdate or findOneAndUpdate).
        // By default, MongoDB/Mongoose returns the original document as it was before the changes were applied. When you add { new: true }, you are telling Mongoose: "Apply the update first, then give me back the updated version."

        //after upload delete the file from the disk
        fs.unlinkSync(file.path)

        return {
            url: uploadResponse.url,
            fileId: uploadResponse.fileId
        }


    } catch (error) {
        try{
            if(file.path && fs.existsSync(file.path)){
                fs.unlinkSync(file.path)
            }
        } catch(err){
            console.log("Error deleting emp file", err.message)
        }

        throw ApiError.internalServerError("Failed to upload avatar")
    }
}



export {register, login, refresh, verifyEmail, forgotPassword, resetPassword, logout, getMe, uploadAvatar }