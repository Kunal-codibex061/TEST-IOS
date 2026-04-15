import type { ObjectSchema } from 'joi';
import type { NextFunction, Request, Response } from 'express';
import { StatusCodes } from 'http-status-codes';

export const validateBody = (schema: ObjectSchema) => {
  return (req: Request, res: Response, next: NextFunction) => {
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
