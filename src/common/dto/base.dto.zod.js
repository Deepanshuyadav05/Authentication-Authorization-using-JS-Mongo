import { z } from 'zod';
import ApiError from "../utils/api-error.js";

class zodDto{
    static schema = z.object({})

    static zodValidate(data){

        const parsedData = this.schema.safeParse(data);
        if(!parsedData.success){
            return new ApiError.badRequest()
        }
        return parsedData.data;  //safeParse return a object and that has a property data that stores the data

    }
}