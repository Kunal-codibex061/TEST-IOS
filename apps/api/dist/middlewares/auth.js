import { StatusCodes } from 'http-status-codes';
import { verifyAccessToken } from '../utils/jwt.js';
export const requireAuth = (req, res, next) => {
    const header = req.header('authorization');
    const token = header?.startsWith('Bearer ') ? header.slice(7) : undefined;
    if (!token) {
        return res.status(StatusCodes.UNAUTHORIZED).json({ message: 'Missing access token' });
    }
    try {
        const payload = verifyAccessToken(token);
        req.user = { userId: payload.userId, role: payload.role };
        return next();
    }
    catch {
        return res.status(StatusCodes.UNAUTHORIZED).json({ message: 'Invalid access token' });
    }
};
