import cookieParser from 'cookie-parser';
import cors from 'cors';
import express from 'express';
import helmet from 'helmet';
import swaggerUi from 'swagger-ui-express';
import { env } from './config/env.js';
import { swaggerSpec } from './config/swagger.js';
import { errorHandler, notFoundHandler } from './middlewares/errorHandler.js';
import { authRouter } from './routes/auth.routes.js';
import { healthRouter } from './routes/health.routes.js';
import { tripRouter } from './routes/trip.routes.js';
import { requestLogger } from './utils/logger.js';
export const createApp = () => {
    const app = express();
    app.set('trust proxy', 1);
    app.use(helmet({
        crossOriginResourcePolicy: false
    }));
    app.use(cors({
        origin(origin, callback) {
            if (!origin)
                return callback(null, true);
            if (env.allowedOrigins.includes(origin))
                return callback(null, true);
            return callback(new Error('Not allowed by CORS'));
        },
        credentials: true
    }));
    app.use(requestLogger);
    app.use(cookieParser());
    app.use(express.json({ limit: '1mb' }));
    app.use(healthRouter);
    app.use('/api', healthRouter);
    app.use('/api/docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec));
    app.use('/api/auth', authRouter);
    app.use('/api/trips', tripRouter);
    app.use(notFoundHandler);
    app.use(errorHandler);
    return app;
};
