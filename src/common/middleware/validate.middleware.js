import ApiError from '../utils/api-error.js';

const validate = (DtoClass) => {
    /*return (req, res, next) => {
        const result = DtoClass.validate(req.body);
        console.log(result)

        if (result.errorMsg) {
            // throw ApiError.badRequest(result.errorMsg.join('; '));
            return next(ApiError.badRequest(result.errorMsg.join('; ')));
        }

        req.body = result.values;
        next();
    }*/
    return (req, res, next) => {
        console.log("middleware is running")
        const {errorMsg, value} = DtoClass.validate(req.body)
        if(errorMsg){ 
            return next(ApiError.badRequest(errorMsg.join("; ")))
        }
        req.body = value
        next()
    }
}

export default validate;