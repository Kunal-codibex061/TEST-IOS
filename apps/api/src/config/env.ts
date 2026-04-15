import dotenv from 'dotenv';

dotenv.config();

const must = (name: string, fallback?: string) => {
  const val = process.env[name] ?? fallback;
  if (!val) {
    throw new Error(`Missing required env var: ${name}`);
  }
  return val;
};

const toInt = (value: string, name: string) => {
  const parsed = Number(value);
  if (!Number.isFinite(parsed)) {
    throw new Error(`Invalid number for ${name}`);
  }
  return parsed;
};

const splitOrigins = (...values: string[]) =>
  values
    .flatMap((v) => v.split(','))
    .map((v) => v.trim())
    .filter(Boolean);

export const env = {
  nodeEnv: process.env.NODE_ENV ?? 'development',
  port: toInt(process.env.PORT ?? '4000', 'PORT'),
  mongoUri: must('MONGO_URI'),

  jwtAccessSecret: must('JWT_ACCESS_SECRET'),
  jwtRefreshSecret: must('JWT_REFRESH_SECRET'),
  accessTokenTtl: process.env.ACCESS_TOKEN_TTL ?? '15m',
  refreshTokenTtl: process.env.REFRESH_TOKEN_TTL ?? '7d',
  cookieSecure: (process.env.COOKIE_SECURE ?? 'false') === 'true',

  otpLength: toInt(process.env.OTP_LENGTH ?? '6', 'OTP_LENGTH'),
  otpTtlMinutes: toInt(process.env.OTP_TTL_MINUTES ?? '10', 'OTP_TTL_MINUTES'),
  otpResendCooldownSeconds: toInt(
    process.env.OTP_RESEND_COOLDOWN_SECONDS ?? '60',
    'OTP_RESEND_COOLDOWN_SECONDS'
  ),
  otpMaxAttempts: toInt(process.env.OTP_MAX_ATTEMPTS ?? '5', 'OTP_MAX_ATTEMPTS'),

  smtpHost: process.env.SMTP_HOST ?? '',
  smtpPort: toInt(process.env.SMTP_PORT ?? '587', 'SMTP_PORT'),
  smtpSecure: (process.env.SMTP_SECURE ?? 'false') === 'true',
  smtpUser: process.env.SMTP_USER ?? '',
  smtpPass: process.env.SMTP_PASS ?? '',
  smtpFromName: process.env.SMTP_FROM_NAME ?? 'Roamana',
  smtpFromEmail: process.env.SMTP_FROM_EMAIL ?? 'no-reply@roamana.com',

  authWindowMinutes: toInt(process.env.AUTH_WINDOW_MINUTES ?? '15', 'AUTH_WINDOW_MINUTES'),
  authMaxRequestsIp: toInt(process.env.AUTH_MAX_REQUESTS_IP ?? '100', 'AUTH_MAX_REQUESTS_IP'),
  authMaxRequestsEmail: toInt(
    process.env.AUTH_MAX_REQUESTS_EMAIL ?? '10',
    'AUTH_MAX_REQUESTS_EMAIL'
  ),

  allowedOrigins: splitOrigins(
    process.env.WEB_URL ?? 'http://localhost',
    process.env.WEB_URL_DEV ?? 'http://localhost:5173',
    process.env.IOS_URL ?? 'roamana://auth'
  )
};

export const isProduction = env.nodeEnv === 'production';
