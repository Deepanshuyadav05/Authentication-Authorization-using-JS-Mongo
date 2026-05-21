import baseDto from "./../../../common/dto/base.dto.joi.js";
import joi from "joi";

class Forgot_pass_Dto extends baseDto {
    static schema = joi.object({
        email: joi.string()
            .email()
            .required()
            .messages({
                "string.email": "Please provide a valid email address",
                "any.required": "Email is required"        //if the required field is missing
            }),

    });
}

export default Forgot_pass_Dto;