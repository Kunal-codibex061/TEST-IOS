import crypto from 'node:crypto';
import { env } from '../config/env.js';

export const generateOtp = () => {
  const min = 10 ** (env.otpLength - 1);
  const max = 10 ** env.otpLength - 1;
  return `${crypto.randomInt(min, max + 1)}`;
};

export const hashOtp = (otp: string, email: string) =>
  crypto
    .createHash('sha256')
    .update(`${otp}:${email.toLowerCase()}:${env.jwtAccessSecret}`)
    .digest('hex');

export const generateInviteCode = () => crypto.randomBytes(4).toString('hex').toUpperCase();
