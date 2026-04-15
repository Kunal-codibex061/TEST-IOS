import mongoose from 'mongoose';
import request from 'supertest';
import { afterAll, afterEach, beforeAll, describe, expect, it } from 'vitest';
import { MongoMemoryServer } from 'mongodb-memory-server';
import { createApp } from '../src/app.js';
import { TripModel } from '../src/models/Trip.js';
import { UserModel } from '../src/models/User.js';
import { signAccessToken } from '../src/utils/jwt.js';

let mongoServer: MongoMemoryServer;
const app = createApp();

const createUserToken = async (email: string) => {
  const user = await UserModel.create({ email, role: 'USER' });
  const token = signAccessToken({ userId: user._id.toString(), role: 'USER' });
  return { user, token };
};

const sampleTrip = {
  title: 'Goa Escape',
  destination: 'Goa',
  startDate: new Date(Date.now() + 2 * 24 * 3600 * 1000).toISOString(),
  endDate: new Date(Date.now() + 5 * 24 * 3600 * 1000).toISOString(),
  budget: 25000,
  maxTravelers: 5,
  description: 'A beautiful trip with beaches and local food.',
  coverImageUrl: 'https://images.example.com/goa.jpg',
  itinerary: [
    {
      date: new Date(Date.now() + 2 * 24 * 3600 * 1000).toISOString(),
      title: 'Arrival and Beach Walk',
      notes: 'Check-in and relax at the beach.',
      places: ['Calangute Beach', 'Baga Beach']
    }
  ]
};

describe('Trip API', () => {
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

  it('creates and lists trips', async () => {
    const { token } = await createUserToken('host@roamana.com');

    const createRes = await request(app)
      .post('/api/trips')
      .set('Authorization', `Bearer ${token}`)
      .send({ ...sampleTrip, visibility: 'PUBLIC' });

    expect(createRes.status).toBe(201);

    const listRes = await request(app)
      .get('/api/trips')
      .set('Authorization', `Bearer ${token}`);

    expect(listRes.status).toBe(200);
    expect(listRes.body.data.length).toBe(1);
  });

  it('requires invite code for private trips', async () => {
    const { token: hostToken } = await createUserToken('private-host@roamana.com');
    const { token: guestToken } = await createUserToken('guest@roamana.com');

    const createRes = await request(app)
      .post('/api/trips')
      .set('Authorization', `Bearer ${hostToken}`)
      .send({ ...sampleTrip, visibility: 'PRIVATE' });

    expect(createRes.status).toBe(201);
    const tripId = createRes.body.data._id;

    const failJoin = await request(app)
      .post(`/api/trips/${tripId}/join`)
      .set('Authorization', `Bearer ${guestToken}`)
      .send({});

    expect(failJoin.status).toBe(403);

    const trip = await TripModel.findById(tripId).lean();
    const successJoin = await request(app)
      .post(`/api/trips/${tripId}/join`)
      .set('Authorization', `Bearer ${guestToken}`)
      .send({ inviteCode: trip?.inviteCode });

    expect(successJoin.status).toBe(200);
  });
});
