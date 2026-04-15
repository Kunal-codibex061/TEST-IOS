import { StatusCodes } from 'http-status-codes';
import { env } from '../config/env.js';
import { OtpCodeModel } from '../models/OtpCode.js';
import { UserModel } from '../models/User.js';
import { ApiError } from '../utils/ApiError.js';
import { generateOtp, hashOtp } from '../utils/otp.js';
import { sendOtpEmail } from './email.service.js';
export const requestOtpForEmail = async (rawEmail) => {
    const email = rawEmail.toLowerCase().trim();
    const now = new Date();
    const latestOtp = await OtpCodeModel.findOne({ email }).sort({ createdAt: -1 });
    if (latestOtp) {
        const deltaSeconds = Math.floor((now.getTime() - latestOtp.lastSentAt.getTime()) / 1000);
        if (deltaSeconds < env.otpResendCooldownSeconds) {
            throw new ApiError(StatusCodes.TOO_MANY_REQUESTS, `Please wait ${env.otpResendCooldownSeconds - deltaSeconds}s before requesting another OTP`);
        }
    }
    const otp = generateOtp();
    const otpHash = hashOtp(otp, email);
    const expiresAt = new Date(now.getTime() + env.otpTtlMinutes * 60 * 1000);
    await OtpCodeModel.create({
        email,
        otpHash,
        attempts: 0,
        lastSentAt: now,
        expiresAt,
        consumed: false
    });
    await sendOtpEmail(email, otp);
    return { ttlMinutes: env.otpTtlMinutes };
};
export const verifyOtpForEmail = async (rawEmail, otp) => {
    const email = rawEmail.toLowerCase().trim();
    const now = new Date();
    const otpRecord = await OtpCodeModel.findOne({ email, consumed: false }).sort({ createdAt: -1 });
    if (!otpRecord) {
        throw new ApiError(StatusCodes.BAD_REQUEST, 'No active OTP found for this email');
    }
    if (otpRecord.expiresAt.getTime() < now.getTime()) {
        throw new ApiError(StatusCodes.BAD_REQUEST, 'OTP has expired');
    }
    if (otpRecord.attempts >= env.otpMaxAttempts) {
        throw new ApiError(StatusCodes.TOO_MANY_REQUESTS, 'Too many OTP attempts. Request a new code');
    }
    const hashed = hashOtp(otp, email);
    if (hashed !== otpRecord.otpHash) {
        otpRecord.attempts += 1;
        await otpRecord.save();
        throw new ApiError(StatusCodes.BAD_REQUEST, 'Invalid OTP');
    }
    otpRecord.consumed = true;
    await otpRecord.save();
    let user = await UserModel.findOne({ email });
    if (!user) {
        user = await UserModel.create({ email, role: 'USER', tokenVersion: 0 });
    }
    return user;
};
