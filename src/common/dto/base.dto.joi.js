import joi from 'joi';

class baseDto {
    static schema = joi.object({});

    static validate(data){
        const {error, value} = this.schema.validate(data, {
            abortEarly: false,
            stripUnknown: false,
        });

        if(error){
            const errorMsg = error.details.map((detail) => detail.message)
            return {errorMsg, value:null}
        }

        return {error:null, value};
    }
}

export default baseDto