import type { Trip } from '../types';

type Props = {
  trip: Trip;
  currentUserId: string;
  onJoin: (trip: Trip) => void;
  onSelect: (trip: Trip) => void;
  selected: boolean;
};

export const TripCard = ({ trip, currentUserId, onJoin, onSelect, selected }: Props) => {
  const isJoined = trip.members.some((member) => member === currentUserId);
  const hostId = typeof trip.hostId === 'string' ? trip.hostId : trip.hostId._id;
  const isHost = hostId === currentUserId;

  return (
    <article
      className={`rounded-2xl border p-4 cursor-pointer transition ${
        selected ? 'border-teal-500 bg-teal-50/70' : 'border-slate-200 bg-white/80 hover:border-teal-300'
      }`}
      onClick={() => onSelect(trip)}
    >
      <div className="flex items-start justify-between gap-3">
        <div>
          <h3 className="font-semibold text-lg">{trip.title}</h3>
          <p className="text-slate-600 text-sm">{trip.destination}</p>
        </div>
        <span
          className={`text-xs px-2 py-1 rounded-full ${
            trip.visibility === 'PRIVATE' ? 'bg-amber-100 text-amber-800' : 'bg-teal-100 text-teal-800'
          }`}
        >
          {trip.visibility}
        </span>
      </div>

      <p className="text-sm text-slate-600 mt-3 line-clamp-2">{trip.description}</p>

      <div className="mt-3 text-sm text-slate-500">
        {new Date(trip.startDate).toLocaleDateString()} - {new Date(trip.endDate).toLocaleDateString()}
      </div>

      <div className="mt-3 text-sm text-slate-500">
        Members: {trip.members.length}/{trip.maxTravelers}
      </div>

      {trip.visibility === 'PRIVATE' && isHost && trip.inviteCode && (
        <div className="mt-2 text-xs text-slate-700">Invite code: {trip.inviteCode}</div>
      )}

      <button
        onClick={(event) => {
          event.stopPropagation();
          onJoin(trip);
        }}
        disabled={isJoined || isHost}
        className="mt-4 rounded-lg bg-teal-700 text-white px-4 py-2 text-sm hover:bg-teal-800 disabled:opacity-50"
      >
        {isHost ? 'Hosting' : isJoined ? 'Joined' : 'Join Trip'}
      </button>
    </article>
  );
};
