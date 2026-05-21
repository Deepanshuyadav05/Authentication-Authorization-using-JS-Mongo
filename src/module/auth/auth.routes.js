import { Router } from "express";
import * as authController from "./auth.controller.js";
import validate from "../../common/middleware/validate.middleware.js";
import registerDto from "./dto/register.dto.js";
import loginDto from "./dto/login.dto.js";
import Forgot_pass_Dto from "./dto/forgot_pass.dto.js";
import Password_Dto from "./dto/password.dto.js";
import {authenticate} from "./auth.middleware.js";
import {upload} from "../../common/middleware/multer.middleware.js";


const router = Router();
console.log("router hit");


router.post('/register',validate(registerDto) ,authController.register)
//The syntax /:token is an Express-specific way to define a Dynamic Parameter. The colon (:) tells Express: Anything that comes after /verify-email/ should be treated as a variable named 'token'
router.post('/verify-email/:token', authController.verifyEmail)
router.post('/login',validate(loginDto) ,authController.login)
router.post('/refresh', authController.refresh)
router.post('/forgot-password', validate(Forgot_pass_Dto), authController.forgotPassword)
//The syntax /:token is an Express-specific way to define a Dynamic Parameter. The colon (:) tells Express: Anything that comes after /forgot-password/ should be treated as a variable named 'token'
router.post('/reset-password/:token', validate(Password_Dto), authController.resetPassword)
router.post('/logout',authenticate ,authController.logout)
router.post('/get-me', authenticate ,authController.getMe)

router.post('/avatar', authenticate, upload.single("avatar"), authController.uploadAvatar)
// router.post('/avatar', upload.single("avatar"), authController.uploadAvatar)


export default router;
