import mongoose from 'mongoose';
import request from 'supertest';
import { afterAll, afterEach, beforeAll, describe, expect, it } from 'vitest';
import { MongoMemoryServer } from 'mongodb-memory-server';
import { createApp } from '../src/app.js';
import { OtpCodeModel } from '../src/models/OtpCode.js';
import { hashOtp } from '../src/utils/otp.js';

let mongoServer: MongoMemoryServer;
const app = createApp();

describe('Auth API', () => {
  beforeAll(async () => {
    mongoServer = await MongoMemoryServer.create();
    await mongoose.connect(mongoServer.getUri());
  });

  afterEach(async () => {
    const collections = mongoose.connection.collections;
    await Promise.all(Object.values(collections).map((collection) => collection.deleteMany({})));
  });

  afterAll(async () => {
    await mongoose.disconnect();
    await mongoServer.stop();
  });

  it('requests OTP successfully', async () => {
    const res = await request(app).post('/api/auth/request-otp').send({ email: 'user@roamana.com' });

    expect(res.status).toBe(200);
    expect(res.body.message).toBe('OTP sent successfully');

    const otpDoc = await OtpCodeModel.findOne({ email: 'user@roamana.com' });
    expect(otpDoc).toBeTruthy();
  });

  it('verifies OTP and refreshes token', async () => {
    const email = 'verify@roamana.com';
    await OtpCodeModel.create({
      email,
      otpHash: hashOtp('123456', email),
      attempts: 0,
      lastSentAt: new Date(),
      expiresAt: new Date(Date.now() + 10 * 60 * 1000),
      consumed: false
    });

    const verifyRes = await request(app)
      .post('/api/auth/verify-otp')
      .send({ email, otp: '123456' });

    expect(verifyRes.status).toBe(200);
    expect(verifyRes.body.accessToken).toBeTruthy();
    expect(verifyRes.body.refreshToken).toBeTruthy();

    const meRes = await request(app)
      .get('/api/auth/me')
      .set('Authorization', `Bearer ${verifyRes.body.accessToken}`);
    expect(meRes.status).toBe(200);
    expect(meRes.body.user.email).toBe(email);

    const refreshRes = await request(app)
      .post('/api/auth/refresh')
      .send({ refreshToken: verifyRes.body.refreshToken });
    expect(refreshRes.status).toBe(200);
    expect(refreshRes.body.accessToken).toBeTruthy();
  });
});
