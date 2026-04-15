import { io } from 'socket.io-client';

const SOCKET_PATH = import.meta.env.VITE_SOCKET_PATH ?? '/socket.io';

export const createTripSocket = (token: string) =>
  io('/trip-chat', {
    path: SOCKET_PATH,
    transports: ['websocket'],
    auth: {
      token
    }
  });
