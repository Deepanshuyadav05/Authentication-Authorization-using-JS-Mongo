import * as authService from "./auth.service.js";
import ApiResponse from "../../common/utils/api-response.js";
import ApiError from "../../common/utils/api-error.js";


//register
const register = async (req, res) => {
    console.log("controller hit");
    
    const user = await authService.register(req.body);
    ApiResponse.created(res, "User created successfully", user);
};


//verifyEmail
const verifyEmail = async (req, res) => {
    console.log("verify email started")

    const {token} = req.params;
    const user = await authService.verifyEmail(token);
    ApiResponse.created(res, "email verified successfully", user);
}


//login
const login = async (req, res) => {
    console.log("login Started")

    const {user, accessToken, refreshToken} = await authService.login(req.body);

    // 2. Cookie Options (Refresh Token - Long Lived)
    const cookieOptions = {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        sameSite: "Strict",
        maxAge: 7 * 24 * 60 * 60 * 1000 // 7 days
    };

    // 3. Attach the cookie to the res object
        res.cookie("refreshToken", refreshToken, cookieOptions);

    // 3. Send Refresh Token in the cookie, and Access Token in the JSON body
    return ApiResponse.ok(res, "User logged in successfully", { user, accessToken });

}


//refresh
const refresh = async (req, res) => {
    console.log("refresh Started")

    //GETTING REFRESH TOKEN FROM REQ.BODY
    /*// Look inside the body to find the "token" key
    const { token } = req.body;  //destructuring*/

    //GETING REFRESH TOKEN FROM COOKIES INSTEAD OF REQ.BODY
    // 1. Get the token from the cookie jar
    const token = req.cookies.refreshToken;

    if (!token) {
        throw ApiError.unauthorizedRequest("Refresh token is missing from cookies");
    }

    const {user, accessToken, refreshToken} = await authService.refresh(token);

    // 2. Cookie Options (Refresh Token - Long Lived)
    const cookieOptions = {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        sameSite: "Strict",
        maxAge: 7 * 24 * 60 * 60 * 1000 // 7 days
    };

    // 3. Attach the cookie to the res object
    res.cookie("refreshToken", refreshToken, cookieOptions);

    // 3. Send Refresh Token in the cookie, and Access Token in the JSON body
    return ApiResponse.ok(res, "Tokens rotated successfully", { user, accessToken });
}


//forgot password
const forgotPassword = async (req, res) => {
    console.log("forgot password started")

    const email = req.body.email;
    await authService.forgotPassword(email);

    return ApiResponse.ok(res, "Password reset instructions sent to email");
}


//reset password
const resetPassword = async (req, res) => {
    console.log("reset password started")

    const {token} = req.params;
    const {password} = req.body;
    const result = await authService.resetPassword(token, password);

    return ApiResponse.ok(res, result.message);
}


//log-out
const logout = async (req, res) => {
    console.log("Logout started");

    // 1. Call the service to clear DB record
    // Assumes your auth middleware puts user info in req.user
    await authService.logout(req.user._id);

    // 2. Clear the cookie from the browser
    res.clearCookie("refreshToken");

    // 3. Send a final response
    return ApiResponse.ok(res, "Logged out successfully");
};


//get me
const getMe = async (req, res) => {
    console.log("get me started");

    const user = await authService.getMe(req.user._id);
    return ApiResponse.ok(res, "User fetched successfully", user);
}


//avatar
const uploadAvatar = async (req, res) => {
    console.log("avatar started");

    try {
        const file = req.file;
        if(!file) throw ApiError.badRequest("No file uploaded");

        const result = await authService.uploadAvatar(req.user.id, file);
        return ApiResponse.ok(res, "Avatar uploaded successfully", {avatarUrl: result.url});

    } catch(error) {
        console.log("upload error: ", error.message);
        return ApiError.internalServerError("Something went wrong while uploading the avatar")
    }
}



export {register,verifyEmail, login, refresh, forgotPassword, resetPassword, logout, getMe, uploadAvatar}