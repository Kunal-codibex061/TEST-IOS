import { useCallback, useEffect, useMemo, useState } from 'react';
import { apiRequest } from '../lib/api';
import { useAuth } from '../context/AuthContext';
import { CreateTripModal } from '../components/CreateTripModal';
import { TripCard } from '../components/TripCard';
import { TripChat } from '../components/TripChat';
import type { Trip } from '../types';

type TripsResponse = {
  data: Trip[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
};

export const HomePage = () => {
  const { user, accessToken, logout } = useAuth();
  const [trips, setTrips] = useState<Trip[]>([]);
  const [selectedTripId, setSelectedTripId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [showModal, setShowModal] = useState(false);

  const fetchTrips = useCallback(async () => {
    if (!accessToken) return;
    setLoading(true);
    setError('');

    try {
      const res = await apiRequest<TripsResponse>('/trips', { token: accessToken });
      setTrips(res.data);
      if (!selectedTripId && res.data.length > 0) {
        setSelectedTripId(res.data[0]._id);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load trips');
    } finally {
      setLoading(false);
    }
  }, [accessToken, selectedTripId]);

  useEffect(() => {
    fetchTrips();
  }, [fetchTrips]);

  const selectedTrip = useMemo(
    () => trips.find((trip) => trip._id === selectedTripId) ?? null,
    [selectedTripId, trips]
  );

  const isJoined = selectedTrip
    ? selectedTrip.members.some((member) => member === user?.id)
    : false;

  const createTrip = async (payload: unknown) => {
    if (!accessToken) return;

    await apiRequest('/trips', {
      method: 'POST',
      body: payload,
      token: accessToken
    });

    await fetchTrips();
  };

  const joinTrip = async (trip: Trip) => {
    if (!accessToken) return;

    let inviteCode: string | undefined;
    if (trip.visibility === 'PRIVATE') {
      inviteCode = window.prompt('Enter private trip invite code') ?? '';
    }

    await apiRequest(`/trips/${trip._id}/join`, {
      method: 'POST',
      body: inviteCode ? { inviteCode } : {},
      token: accessToken
    });

    await fetchTrips();
    setSelectedTripId(trip._id);
  };

  if (!user || !accessToken) {
    return null;
  }

  return (
    <main className="min-h-screen px-4 py-6 md:px-8">
      <header className="mb-6 flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h1 className="text-3xl md:text-4xl font-semibold">Roamana Trips</h1>
          <p className="text-slate-600 mt-1">Welcome {user.email}. Discover, create, and chat with travelers.</p>
        </div>
        <div className="flex gap-2">
          <button
            onClick={() => setShowModal(true)}
            className="rounded-xl bg-orange-600 text-white px-4 py-2 font-medium hover:bg-orange-700"
          >
            Create Trip
          </button>
          <button onClick={logout} className="rounded-xl border border-slate-300 px-4 py-2 font-medium">
            Logout
          </button>
        </div>
      </header>

      {loading && <p className="text-slate-600">Loading trips...</p>}
      {error && <p className="text-red-600">{error}</p>}

      <section className="grid xl:grid-cols-[1.15fr_0.85fr] gap-6">
        <div className="card-surface rounded-2xl p-4">
          <h2 className="text-xl font-semibold mb-4">Available trips</h2>
          <div className="grid md:grid-cols-2 gap-4">
            {trips.map((trip) => (
              <TripCard
                key={trip._id}
                trip={trip}
                currentUserId={user.id}
                onJoin={joinTrip}
                onSelect={(selected) => setSelectedTripId(selected._id)}
                selected={trip._id === selectedTripId}
              />
            ))}
          </div>
        </div>

        <TripChat trip={selectedTrip} user={user} accessToken={accessToken} joined={isJoined} />
      </section>

      <CreateTripModal open={showModal} onClose={() => setShowModal(false)} onSubmit={createTrip} />
    </main>
  );
};
