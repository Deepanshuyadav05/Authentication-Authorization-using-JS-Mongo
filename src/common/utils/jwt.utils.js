import jwt from 'jsonwebtoken';
import crypto from 'crypto';
import 'dotenv/config';

//GENERATE / VERIFICATION RESET TOKEN
const generateSecureTokenPair = () => {
    const rawToken = crypto.randomBytes(32).toString('hex')
    //hash this token
    const  hashedToken = crypto.createHash('sha256').update(rawToken).digest('hex')
    return {rawToken, hashedToken}
}


//JWT tokens

// REFRESH TOKEN
const generateRefreshToken = (payload) => {
    return jwt.sign(payload, process.env.JWT_REFRESH_SECRET, {expiresIn: process.env.JWT_REFRESH_EXPIRES_IN || '7d'})
}
// REFRESH TOKEN VERIFY
const verifyRefreshToken = (token) => {
    return jwt.verify(token, process.env.JWT_REFRESH_SECRET)
}

// ACCESS TOKEN
const generateAccessToken = (payload) => {
    return jwt.sign(payload, process.env.JWT_ACCESS_SECRET, {expiresIn: process.env.JWT_ACCESS_EXPIRES_IN || '15m'})
}
// ACCESS TOKEN VERIFY
const verifyAccessToken = (token) => {
    return jwt.verify(token, process.env.JWT_ACCESS_SECRET)
}








export { generateSecureTokenPair, generateRefreshToken, verifyRefreshToken, generateAccessToken, verifyAccessToken}