import { FormEvent, useEffect, useMemo, useState } from 'react';
import { createTripSocket } from '../lib/socket';
import type { ChatMessage, Trip, User } from '../types';

type Props = {
  trip: Trip | null;
  user: User;
  accessToken: string;
  joined: boolean;
};

export const TripChat = ({ trip, user, accessToken, joined }: Props) => {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState('');
  const [status, setStatus] = useState('Connect to chat by selecting a joined trip.');

  const socket = useMemo(() => createTripSocket(accessToken), [accessToken]);

  useEffect(() => {
    socket.on('connect', () => {
      setStatus('Connected');
    });

    socket.on('connect_error', () => {
      setStatus('Unable to connect to chat.');
    });

    socket.on('message_received', (incoming: ChatMessage) => {
      setMessages((prev) => [...prev, incoming]);
    });

    return () => {
      socket.disconnect();
    };
  }, [socket]);

  useEffect(() => {
    if (!trip || !joined) {
      setMessages([]);
      setStatus('Join a trip to access live chat.');
      return;
    }

    socket.emit('join_trip', trip._id, (joinRes: { ok: boolean; message?: string }) => {
      if (!joinRes.ok) {
        setStatus(joinRes.message ?? 'Could not join chat room');
        return;
      }

      socket.emit(
        'chat_history',
        { tripId: trip._id, limit: 40 },
        (historyRes: { ok: boolean; message?: string; messages?: ChatMessage[] }) => {
          if (!historyRes.ok) {
            setStatus(historyRes.message ?? 'Failed to load history');
            return;
          }

          setMessages(historyRes.messages ?? []);
          setStatus('Connected to trip room');
        }
      );
    });
  }, [joined, socket, trip]);

  const handleSend = (event: FormEvent) => {
    event.preventDefault();
    if (!trip || !input.trim()) return;

    socket.emit('send_message', { tripId: trip._id, message: input }, (res: { ok: boolean; message?: string }) => {
      if (!res.ok) {
        setStatus(res.message ?? 'Failed to send');
      }
    });

    setInput('');
  };

  return (
    <section className="card-surface rounded-2xl p-4 h-[30rem] flex flex-col">
      <div className="pb-3 border-b border-slate-200">
        <h3 className="font-semibold text-lg">Trip Chat</h3>
        <p className="text-sm text-slate-500">{trip ? `Room: ${trip.title}` : 'No trip selected'}</p>
        <p className="text-xs text-slate-400 mt-1">{status}</p>
      </div>

      <div className="flex-1 overflow-y-auto py-3 space-y-2">
        {messages.map((message) => {
          const senderId = typeof message.userId === 'string' ? message.userId : message.userId._id;
          const senderEmail = typeof message.userId === 'string' ? 'Traveler' : message.userId.email;
          const mine = senderId === user.id;

          return (
            <div
              key={message._id}
              className={`max-w-[90%] rounded-xl px-3 py-2 text-sm ${
                mine ? 'ml-auto bg-teal-700 text-white' : 'bg-slate-100 text-slate-800'
              }`}
            >
              <div className="text-xs opacity-80 mb-1">{mine ? 'You' : senderEmail}</div>
              <div>{message.message}</div>
            </div>
          );
        })}
      </div>

      <form className="pt-3 border-t border-slate-200 flex gap-2" onSubmit={handleSend}>
        <input
          className="flex-1 rounded-xl border border-slate-200 px-3 py-2"
          placeholder={joined ? 'Write a message...' : 'Join the trip to chat'}
          value={input}
          onChange={(event) => setInput(event.target.value)}
          disabled={!joined}
        />
        <button
          type="submit"
          disabled={!joined || !input.trim()}
          className="rounded-xl bg-orange-600 text-white px-4 py-2 hover:bg-orange-700 disabled:opacity-50"
        >
          Send
        </button>
      </form>
    </section>
  );
};
