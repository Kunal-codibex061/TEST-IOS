import jwt, { type SignOptions } from 'jsonwebtoken';
import { env } from '../config/env.js';

export type AccessPayload = {
  userId: string;
  role: 'USER' | 'ADMIN';
};

export type RefreshPayload = AccessPayload & {
  tokenVersion: number;
};

export const signAccessToken = (payload: AccessPayload) =>
  jwt.sign(payload, env.jwtAccessSecret, {
    expiresIn: env.accessTokenTtl
  } as SignOptions);

export const signRefreshToken = (payload: RefreshPayload) =>
  jwt.sign(payload, env.jwtRefreshSecret, {
    expiresIn: env.refreshTokenTtl
  } as SignOptions);

export const verifyAccessToken = (token: string) =>
  jwt.verify(token, env.jwtAccessSecret) as AccessPayload;

export const verifyRefreshToken = (token: string) =>
  jwt.verify(token, env.jwtRefreshSecret) as RefreshPayload;
