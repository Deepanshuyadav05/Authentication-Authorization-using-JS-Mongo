import ApiError from "../../common/utils/api-error.js";
import User from "./auth.model.js";
import {verifyAccessToken} from "../../common/utils/jwt.utils.js";

const authenticate = async (req, res, next) => {
    let token;

    if(req.headers.authorization?.startsWith("Bearer")){
        //the token will be in the format of "Bearer TOKENVALUE"
        token = req.headers.authorization.split(" ")[1]
        //we split it like this because by splitting on the " " we get 2 values bearer and TOKENVALUE but we need token value so we did [1]
    }

    //Fail if no token is found in the header
    if(!token) throw ApiError.unauthorizedRequest("Not authenticated")

    // A utility function that checks if the token is valid, not expired, and hasn't been tampered with.
    const decoded = verifyAccessToken(token);  //by this we will get all the data(payload) we given in the token

    //Queries your MongoDB database to ensure the user associated with that token still exists.
    const user = await User.findById(decoded.id);
    if(!user) throw ApiError.unauthorizedRequest("user No longer exists")

    //A custom object attached to the request so that the next function in line knows exactly who is making the request.
    req.user = user;

    next()

}

export {authenticate}