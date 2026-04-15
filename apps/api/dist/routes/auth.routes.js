import { Router } from 'express';
import { StatusCodes } from 'http-status-codes';
import { REFRESH_COOKIE_NAME } from '../constants/auth.js';
import { authIpLimiter, authEmailLimiter } from '../middlewares/rateLimit.js';
import { validateBody } from '../middlewares/validate.js';
import { UserModel } from '../models/User.js';
import { logoutSchema, refreshSchema, requestOtpSchema, verifyOtpSchema } from '../schemas/auth.schemas.js';
import { requestOtpForEmail, verifyOtpForEmail } from '../services/auth.service.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { verifyRefreshToken } from '../utils/jwt.js';
import { clearRefreshCookie, issueAuthTokens, setRefreshCookie } from '../utils/tokens.js';
import { requireAuth } from '../middlewares/auth.js';
export const authRouter = Router();
const extractRefreshToken = (req) => {
    const authHeader = req.header('authorization');
    const bearer = authHeader?.startsWith('Bearer ') ? authHeader.slice(7) : undefined;
    return req.body?.refreshToken || req.cookies?.[REFRESH_COOKIE_NAME] || bearer;
};
/**
 * @swagger
 * /auth/request-otp:
 *   post:
 *     tags: [Auth]
 *     summary: Request OTP for login
 */
authRouter.post('/request-otp', authIpLimiter, validateBody(requestOtpSchema), asyncHandler(async (req, res) => {
    const email = req.body.email.toLowerCase();
    if (!authEmailLimiter(email)) {
        return res.status(StatusCodes.TOO_MANY_REQUESTS).json({
            message: 'Too many OTP requests for this email. Try again later.'
        });
    }
    const result = await requestOtpForEmail(email);
    return res.status(StatusCodes.OK).json({
        message: 'OTP sent successfully',
        ...result
    });
}));
/**
 * @swagger
 * /auth/verify-otp:
 *   post:
 *     tags: [Auth]
 *     summary: Verify OTP and get tokens
 */
authRouter.post('/verify-otp', authIpLimiter, validateBody(verifyOtpSchema), asyncHandler(async (req, res) => {
    const { email, otp } = req.body;
    const user = await verifyOtpForEmail(email, otp);
    const { accessToken, refreshToken } = issueAuthTokens(user);
    setRefreshCookie(res, refreshToken);
    return res.status(StatusCodes.OK).json({
        accessToken,
        refreshToken,
        user: {
            id: user._id,
            email: user.email,
            role: user.role
        }
    });
}));
/**
 * @swagger
 * /auth/refresh:
 *   post:
 *     tags: [Auth]
 *     summary: Refresh access token
 */
authRouter.post('/refresh', validateBody(refreshSchema), asyncHandler(async (req, res) => {
    const token = extractRefreshToken(req);
    if (!token) {
        return res.status(StatusCodes.UNAUTHORIZED).json({ message: 'Missing refresh token' });
    }
    try {
        const payload = verifyRefreshToken(token);
        const user = await UserModel.findById(payload.userId);
        if (!user || user.tokenVersion !== payload.tokenVersion) {
            clearRefreshCookie(res);
            return res.status(StatusCodes.UNAUTHORIZED).json({ message: 'Invalid refresh token' });
        }
        const { accessToken, refreshToken } = issueAuthTokens(user);
        setRefreshCookie(res, refreshToken);
        return res.status(StatusCodes.OK).json({
            accessToken,
            refreshToken,
            user: {
                id: user._id,
                email: user.email,
                role: user.role
            }
        });
    }
    catch {
        clearRefreshCookie(res);
        return res.status(StatusCodes.UNAUTHORIZED).json({ message: 'Invalid refresh token' });
    }
}));
/**
 * @swagger
 * /auth/logout:
 *   post:
 *     tags: [Auth]
 *     summary: Logout user and revoke refresh token
 */
authRouter.post('/logout', validateBody(logoutSchema), asyncHandler(async (req, res) => {
    const token = extractRefreshToken(req);
    if (token) {
        try {
            const payload = verifyRefreshToken(token);
            await UserModel.findByIdAndUpdate(payload.userId, { $inc: { tokenVersion: 1 } });
        }
        catch {
            // ignored intentionally for idempotent logout
        }
    }
    clearRefreshCookie(res);
    return res.status(StatusCodes.OK).json({ message: 'Logged out' });
}));
/**
 * @swagger
 * /auth/me:
 *   get:
 *     tags: [Auth]
 *     summary: Get current user profile
 *     security:
 *       - bearerAuth: []
 */
authRouter.get('/me', requireAuth, asyncHandler(async (req, res) => {
    const user = await UserModel.findById(req.user?.userId).lean();
    if (!user) {
        return res.status(StatusCodes.NOT_FOUND).json({ message: 'User not found' });
    }
    return res.status(StatusCodes.OK).json({
        user: {
            id: user._id,
            email: user.email,
            role: user.role
        }
    });
}));
