
const validate = (DtoClass) => {
    return (req, res, next) => {

        const parsedData = DtoClass.zodValidate(req.body);
        req.body = parsedData;
        next();

    }
}