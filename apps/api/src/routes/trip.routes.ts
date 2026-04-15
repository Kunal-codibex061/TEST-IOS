import { Router } from 'express';
import { StatusCodes } from 'http-status-codes';
import mongoose from 'mongoose';
import { requireAuth } from '../middlewares/auth.js';
import { validateBody } from '../middlewares/validate.js';
import { TripModel } from '../models/Trip.js';
import { createTripSchema, joinTripSchema } from '../schemas/trip.schemas.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { generateInviteCode } from '../utils/otp.js';
import { sanitizeText } from '../utils/sanitize.js';

export const tripRouter = Router();

tripRouter.use(requireAuth);

const isTripMember = (trip: { members: mongoose.Types.ObjectId[] }, userId: string) =>
  trip.members.some((member) => member.toString() === userId);

/**
 * @swagger
 * /trips:
 *   get:
 *     tags: [Trips]
 *     summary: List trips for home feed
 *     security:
 *       - bearerAuth: []
 */
tripRouter.get(
  '/',
  asyncHandler(async (req, res) => {
    const page = Number(req.query.page ?? '1');
    const limit = Math.min(Number(req.query.limit ?? '20'), 50);
    const skip = (Math.max(page, 1) - 1) * limit;
    const destination = typeof req.query.destination === 'string' ? sanitizeText(req.query.destination) : '';

    const baseFilter: Record<string, unknown> = {
      $or: [{ visibility: 'PUBLIC' }, { members: req.user?.userId }]
    };

    if (destination) {
      baseFilter.destination = { $regex: destination, $options: 'i' };
    }

    const [trips, total] = await Promise.all([
      TripModel.find(baseFilter)
        .sort({ startDate: 1 })
        .skip(skip)
        .limit(limit)
        .populate('hostId', 'email')
        .lean(),
      TripModel.countDocuments(baseFilter)
    ]);

    return res.status(StatusCodes.OK).json({
      data: trips,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit)
      }
    });
  })
);

/**
 * @swagger
 * /trips:
 *   post:
 *     tags: [Trips]
 *     summary: Create a new trip
 *     security:
 *       - bearerAuth: []
 */
tripRouter.post(
  '/',
  validateBody(createTripSchema),
  asyncHandler(async (req, res) => {
    const payload = req.body as {
      title: string;
      destination: string;
      startDate: string;
      endDate: string;
      budget: number;
      maxTravelers: number;
      description: string;
      coverImageUrl: string;
      visibility: 'PUBLIC' | 'PRIVATE';
      itinerary: { date: string; title: string; notes: string; places: string[] }[];
    };

    if (new Date(payload.endDate).getTime() < new Date(payload.startDate).getTime()) {
      return res.status(StatusCodes.BAD_REQUEST).json({ message: 'End date cannot be before start date' });
    }

    const trip = await TripModel.create({
      title: sanitizeText(payload.title),
      destination: sanitizeText(payload.destination),
      startDate: payload.startDate,
      endDate: payload.endDate,
      budget: payload.budget,
      maxTravelers: payload.maxTravelers,
      description: sanitizeText(payload.description),
      coverImageUrl: payload.coverImageUrl,
      visibility: payload.visibility,
      inviteCode: payload.visibility === 'PRIVATE' ? generateInviteCode() : '',
      hostId: req.user?.userId,
      members: [req.user?.userId],
      itinerary: payload.itinerary.map((item) => ({
        date: item.date,
        title: sanitizeText(item.title),
        notes: sanitizeText(item.notes),
        places: item.places.map((place) => sanitizeText(place))
      }))
    });

    return res.status(StatusCodes.CREATED).json({ data: trip });
  })
);

/**
 * @swagger
 * /trips/{id}:
 *   get:
 *     tags: [Trips]
 *     summary: Get trip details
 *     security:
 *       - bearerAuth: []
 */
tripRouter.get(
  '/:id',
  asyncHandler(async (req, res) => {
    const trip = await TripModel.findById(req.params.id).populate('hostId', 'email').lean();
    if (!trip) {
      return res.status(StatusCodes.NOT_FOUND).json({ message: 'Trip not found' });
    }

    const joined = trip.members.some((member) => member.toString() === req.user?.userId);

    if (trip.visibility === 'PRIVATE' && !joined) {
      return res.status(StatusCodes.FORBIDDEN).json({ message: 'Private trip. Join with invite code.' });
    }

    return res.status(StatusCodes.OK).json({ data: trip, joined });
  })
);

/**
 * @swagger
 * /trips/{id}/join:
 *   post:
 *     tags: [Trips]
 *     summary: Join a trip
 *     security:
 *       - bearerAuth: []
 */
tripRouter.post(
  '/:id/join',
  validateBody(joinTripSchema),
  asyncHandler(async (req, res) => {
    const trip = await TripModel.findById(req.params.id);
    if (!trip) {
      return res.status(StatusCodes.NOT_FOUND).json({ message: 'Trip not found' });
    }

    const userId = req.user?.userId as string;

    if (isTripMember(trip, userId)) {
      return res.status(StatusCodes.OK).json({ message: 'Already joined', data: trip });
    }

    if (trip.members.length >= trip.maxTravelers) {
      return res.status(StatusCodes.BAD_REQUEST).json({ message: 'Trip is full' });
    }

    if (trip.visibility === 'PRIVATE') {
      const inviteCode = ((req.body as { inviteCode?: string }).inviteCode ?? '').trim().toUpperCase();
      if (!inviteCode || inviteCode !== trip.inviteCode) {
        return res.status(StatusCodes.FORBIDDEN).json({ message: 'Invalid invite code' });
      }
    }

    trip.members.push(new mongoose.Types.ObjectId(userId));
    await trip.save();

    return res.status(StatusCodes.OK).json({ message: 'Joined trip', data: trip });
  })
);

/**
 * @swagger
 * /trips/{id}/leave:
 *   post:
 *     tags: [Trips]
 *     summary: Leave a trip
 *     security:
 *       - bearerAuth: []
 */
tripRouter.post(
  '/:id/leave',
  asyncHandler(async (req, res) => {
    const trip = await TripModel.findById(req.params.id);
    if (!trip) {
      return res.status(StatusCodes.NOT_FOUND).json({ message: 'Trip not found' });
    }

    const userId = req.user?.userId as string;

    if (trip.hostId.toString() === userId) {
      return res.status(StatusCodes.BAD_REQUEST).json({ message: 'Host cannot leave their own trip' });
    }

    trip.members = trip.members.filter((member) => member.toString() !== userId);
    await trip.save();

    return res.status(StatusCodes.OK).json({ message: 'Left trip', data: trip });
  })
);

tripRouter.get(
  '/:id/chat-history',
  asyncHandler(async (req, res) => {
    const trip = await TripModel.findById(req.params.id).lean();
    if (!trip) {
      return res.status(StatusCodes.NOT_FOUND).json({ message: 'Trip not found' });
    }

    const joined = trip.members.some((member) => member.toString() === req.user?.userId);
    if (!joined) {
      return res.status(StatusCodes.FORBIDDEN).json({ message: 'Join the trip to access chat' });
    }

    return res.status(StatusCodes.OK).json({ message: 'Use socket event `chat_history` for messages' });
  })
);
