import { StatusCodes } from 'http-status-codes';
export const validateBody = (schema) => {
    return (req, res, next) => {
        const { error, value } = schema.validate(req.body, {
            abortEarly: false,
            stripUnknown: true
        });
        if (error) {
            return res.status(StatusCodes.BAD_REQUEST).json({
                error: 'ValidationError',
                message: error.details.map((d) => d.message).join(', ')
            });
        }
        req.body = value;
        return next();
    };
};
