import { render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { TripChat } from '../components/TripChat';

const on = vi.fn();
const emit = vi.fn();
const disconnect = vi.fn();

vi.mock('../lib/socket', () => ({
  createTripSocket: () => ({
    on,
    emit,
    disconnect
  })
}));

describe('TripChat', () => {
  it('shows disabled state when user has not joined', () => {
    render(
      <TripChat
        trip={null}
        user={{ id: 'u1', email: 'u1@roamana.com', role: 'USER' }}
        accessToken="token"
        joined={false}
      />
    );

    expect(screen.getByPlaceholderText(/join the trip to chat/i)).toBeDisabled();
  });
});
