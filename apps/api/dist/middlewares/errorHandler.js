import { StatusCodes } from 'http-status-codes';
import { ApiError } from '../utils/ApiError.js';
export const notFoundHandler = (_req, res) => {
    res.status(StatusCodes.NOT_FOUND).json({
        error: 'NotFound',
        message: 'Route not found'
    });
};
export const errorHandler = (err, _req, res, _next) => {
    if (err instanceof ApiError) {
        return res.status(err.statusCode).json({
            error: 'ApiError',
            message: err.message
        });
    }
    return res.status(StatusCodes.INTERNAL_SERVER_ERROR).json({
        error: 'InternalServerError',
        message: 'Something went wrong'
    });
};
