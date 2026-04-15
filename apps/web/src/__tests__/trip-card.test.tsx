import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { TripCard } from '../components/TripCard';
import type { Trip } from '../types';

const baseTrip: Trip = {
  _id: 'trip-1',
  title: 'Himalayan Trail',
  destination: 'Manali',
  startDate: new Date().toISOString(),
  endDate: new Date().toISOString(),
  budget: 22000,
  maxTravelers: 5,
  description: 'Adventure trip',
  coverImageUrl: '',
  visibility: 'PUBLIC',
  hostId: { _id: 'host-1', email: 'host@roamana.com' },
  members: ['host-1'],
  itinerary: [],
  createdAt: new Date().toISOString()
};

describe('TripCard', () => {
  it('calls join handler for non-host traveler', () => {
    const onJoin = vi.fn();
    const onSelect = vi.fn();

    render(
      <TripCard trip={baseTrip} currentUserId="guest-1" onJoin={onJoin} onSelect={onSelect} selected={false} />
    );

    fireEvent.click(screen.getByRole('button', { name: /join trip/i }));
    expect(onJoin).toHaveBeenCalledTimes(1);
  });
});
