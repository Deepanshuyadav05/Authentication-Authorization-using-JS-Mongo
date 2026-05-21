import baseDto from "./../../../common/dto/base.dto.joi.js";
import joi from "joi";

class Password_Dto extends baseDto {
    static schema = joi.object({
        password: joi.string().
            required().
            min(6).
            max(20).
            message("password must be 6 char long"),

    });
}

export default Password_Dto;