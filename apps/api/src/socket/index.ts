import type { Server as HttpServer } from 'node:http';
import { Server } from 'socket.io';
import { ChatMessageModel } from '../models/ChatMessage.js';
import { TripModel } from '../models/Trip.js';
import { sanitizeText } from '../utils/sanitize.js';
import { verifyAccessToken } from '../utils/jwt.js';

const roomName = (tripId: string) => `trip:${tripId}`;

const hasMembership = async (tripId: string, userId: string) => {
  const trip = await TripModel.findById(tripId).lean();
  if (!trip) return false;
  return trip.members.some((member) => member.toString() === userId);
};

export const initSocket = (server: HttpServer) => {
  const io = new Server(server, {
    cors: {
      origin: true,
      credentials: true
    },
    path: '/socket.io'
  });

  const tripNamespace = io.of('/trip-chat');

  tripNamespace.use((socket, next) => {
    const tokenFromAuth = socket.handshake.auth.token as string | undefined;
    const authHeader = socket.handshake.headers.authorization;
    const tokenFromHeader =
      typeof authHeader === 'string' && authHeader.startsWith('Bearer ')
        ? authHeader.slice(7)
        : undefined;

    const token = tokenFromAuth || tokenFromHeader;

    if (!token) {
      return next(new Error('Missing token'));
    }

    try {
      const payload = verifyAccessToken(token);
      socket.data.user = { userId: payload.userId, role: payload.role };
      next();
    } catch {
      next(new Error('Invalid token'));
    }
  });

  tripNamespace.on('connection', (socket) => {
    socket.on('join_trip', async (tripId: string, ack?: (payload: unknown) => void) => {
      const userId = socket.data.user?.userId as string;
      const allowed = await hasMembership(tripId, userId);
      if (!allowed) {
        ack?.({ ok: false, message: 'Not a trip member' });
        return;
      }

      await socket.join(roomName(tripId));
      ack?.({ ok: true });
    });

    socket.on(
      'chat_history',
      async (
        payload: { tripId: string; limit?: number },
        ack?: (response: { ok: boolean; messages?: unknown[]; message?: string }) => void
      ) => {
        const userId = socket.data.user?.userId as string;
        const allowed = await hasMembership(payload.tripId, userId);
        if (!allowed) {
          ack?.({ ok: false, message: 'Not authorized' });
          return;
        }

        const limit = Math.min(Math.max(payload.limit ?? 30, 1), 100);
        const messages = await ChatMessageModel.find({ tripId: payload.tripId })
          .sort({ createdAt: -1 })
          .limit(limit)
          .populate('userId', 'email')
          .lean();

        ack?.({ ok: true, messages: messages.reverse() });
      }
    );

    socket.on(
      'send_message',
      async (
        payload: { tripId: string; message: string },
        ack?: (response: { ok: boolean; message?: string }) => void
      ) => {
        const userId = socket.data.user?.userId as string;
        const allowed = await hasMembership(payload.tripId, userId);
        if (!allowed) {
          ack?.({ ok: false, message: 'Not authorized' });
          return;
        }

        const safeMessage = sanitizeText(payload.message || '');
        if (!safeMessage) {
          ack?.({ ok: false, message: 'Message cannot be empty' });
          return;
        }

        const saved = await ChatMessageModel.create({
          tripId: payload.tripId,
          userId,
          message: safeMessage
        });

        const populated = await saved.populate('userId', 'email');
        tripNamespace.to(roomName(payload.tripId)).emit('message_received', populated.toObject());
        ack?.({ ok: true });
      }
    );
  });

  return io;
};
