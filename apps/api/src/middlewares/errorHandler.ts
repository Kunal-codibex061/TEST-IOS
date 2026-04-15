import type { NextFunction, Request, Response } from 'express';
import { StatusCodes } from 'http-status-codes';
import { ApiError } from '../utils/ApiError.js';

export const notFoundHandler = (_req: Request, res: Response) => {
  res.status(StatusCodes.NOT_FOUND).json({
    error: 'NotFound',
    message: 'Route not found'
  });
};

export const errorHandler = (err: Error, _req: Request, res: Response, _next: NextFunction) => {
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
