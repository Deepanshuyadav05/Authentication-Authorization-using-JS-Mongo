import baseDto from "./../../../common/dto/base.dto.joi.js";
import joi from "joi";

class LoginDto extends baseDto {
    static schema = joi.object({
        email: joi.string()
            .email()
            .required()
            .messages({
                "string.email": "Please provide a valid email address",
                "any.required": "Email is required"        //if the required field is missing
            }),

        password: joi.string()
            .required()
            .min(6)
            .max(20)
            .messages({
                "string.min": "Password must be at least 6 characters long",
                "string.max": "Password cannot exceed 20 characters",
                "any.required": "Password is required"
            }),
    });
}

export default LoginDto;