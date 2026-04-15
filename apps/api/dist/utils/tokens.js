import { REFRESH_COOKIE_NAME } from '../constants/auth.js';
import { env, isProduction } from '../config/env.js';
import { signAccessToken, signRefreshToken } from './jwt.js';
export const issueAuthTokens = (user) => {
    const accessToken = signAccessToken({ userId: user._id.toString(), role: user.role });
    const refreshToken = signRefreshToken({
        userId: user._id.toString(),
        role: user.role,
        tokenVersion: user.tokenVersion
    });
    return { accessToken, refreshToken };
};
export const setRefreshCookie = (res, refreshToken) => {
    res.cookie(REFRESH_COOKIE_NAME, refreshToken, {
        httpOnly: true,
        secure: env.cookieSecure || isProduction,
        sameSite: 'lax',
        path: '/api/auth',
        maxAge: 7 * 24 * 60 * 60 * 1000
    });
};
export const clearRefreshCookie = (res) => {
    res.clearCookie(REFRESH_COOKIE_NAME, { path: '/api/auth' });
};
