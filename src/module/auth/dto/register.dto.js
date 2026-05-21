import baseDto from "./../../../common/dto/base.dto.joi.js";
import joi from "joi";

class RegisterDto extends baseDto{
    static schema = joi.object({
        name: joi.string().required().min(2).max(20),
        email: joi.string().email().required().lowercase(),
        password: joi.string().required().min(6).max(20).message("password must be 6 char long"),
        role: joi.string().valid('user', 'admin').default('user')
    })

}

export default RegisterDto;