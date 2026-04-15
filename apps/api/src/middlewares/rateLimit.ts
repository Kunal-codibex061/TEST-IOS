import rateLimit from 'express-rate-limit';
import { env } from '../config/env.js';

const emailAttempts = new Map<string, { count: number; resetAt: number }>();

export const authIpLimiter = rateLimit({
  windowMs: env.authWindowMinutes * 60 * 1000,
  limit: env.authMaxRequestsIp,
  standardHeaders: true,
  legacyHeaders: false,
  message: { message: 'Too many requests from this IP. Try again later.' }
});

export const authEmailLimiter = (email: string) => {
  const key = email.toLowerCase();
  const now = Date.now();
  const windowMs = env.authWindowMinutes * 60 * 1000;
  const found = emailAttempts.get(key);

  if (!found || now > found.resetAt) {
    emailAttempts.set(key, { count: 1, resetAt: now + windowMs });
    return true;
  }

  if (found.count >= env.authMaxRequestsEmail) {
    return false;
  }

  found.count += 1;
  return true;
};
