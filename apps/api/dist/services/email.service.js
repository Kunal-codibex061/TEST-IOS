import nodemailer from 'nodemailer';
import { env } from '../config/env.js';
const canSendEmail = Boolean(env.smtpHost && env.smtpUser && env.smtpPass);
const transporter = canSendEmail
    ? nodemailer.createTransport({
        host: env.smtpHost,
        port: env.smtpPort,
        secure: env.smtpSecure,
        auth: {
            user: env.smtpUser,
            pass: env.smtpPass
        }
    })
    : null;
export const sendOtpEmail = async (to, otp) => {
    const subject = 'Your Roamana Login OTP';
    const text = `Your OTP is ${otp}. It is valid for ${env.otpTtlMinutes} minutes.`;
    if (!transporter) {
        // In non-configured environments we intentionally log OTP for local/dev verification.
        // Never use this in production.
        // eslint-disable-next-line no-console
        console.log(`[DEV_OTP] ${to}: ${otp}`);
        return;
    }
    await transporter.sendMail({
        from: `${env.smtpFromName} <${env.smtpFromEmail}>`,
        to,
        subject,
        text,
        html: `<p>Your Roamana OTP is <b>${otp}</b>.</p><p>Expires in ${env.otpTtlMinutes} minutes.</p>`
    });
};
