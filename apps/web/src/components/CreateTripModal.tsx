import { FormEvent, useState } from 'react';
import type { ItineraryItem } from '../types';

type TripFormPayload = {
  title: string;
  destination: string;
  startDate: string;
  endDate: string;
  budget: number;
  maxTravelers: number;
  description: string;
  coverImageUrl: string;
  visibility: 'PUBLIC' | 'PRIVATE';
  itinerary: ItineraryItem[];
};

type Props = {
  open: boolean;
  onClose: () => void;
  onSubmit: (payload: TripFormPayload) => Promise<void>;
};

const emptyItineraryItem = (): ItineraryItem => ({
  date: new Date().toISOString().slice(0, 10),
  title: '',
  notes: '',
  places: ['']
});

export const CreateTripModal = ({ open, onClose, onSubmit }: Props) => {
  const [title, setTitle] = useState('');
  const [destination, setDestination] = useState('');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [budget, setBudget] = useState(0);
  const [maxTravelers, setMaxTravelers] = useState(2);
  const [description, setDescription] = useState('');
  const [coverImageUrl, setCoverImageUrl] = useState('');
  const [visibility, setVisibility] = useState<'PUBLIC' | 'PRIVATE'>('PUBLIC');
  const [itinerary, setItinerary] = useState<ItineraryItem[]>([emptyItineraryItem()]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  if (!open) return null;

  const handleItineraryChange = (index: number, patch: Partial<ItineraryItem>) => {
    setItinerary((prev) => prev.map((item, idx) => (idx === index ? { ...item, ...patch } : item)));
  };

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    setLoading(true);
    setError('');

    try {
      await onSubmit({
        title,
        destination,
        startDate,
        endDate,
        budget,
        maxTravelers,
        description,
        coverImageUrl,
        visibility,
        itinerary: itinerary.map((item) => ({
          ...item,
          places: item.places.map((p) => p.trim()).filter(Boolean)
        }))
      });
      onClose();
      setTitle('');
      setDestination('');
      setStartDate('');
      setEndDate('');
      setBudget(0);
      setMaxTravelers(2);
      setDescription('');
      setCoverImageUrl('');
      setVisibility('PUBLIC');
      setItinerary([emptyItineraryItem()]);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to create trip');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-slate-950/40 backdrop-blur-sm p-4 overflow-y-auto">
      <div className="mx-auto max-w-3xl card-surface rounded-3xl p-6 my-10">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-2xl font-semibold">Create a Trip</h3>
          <button className="text-slate-600 hover:text-slate-900" onClick={onClose} type="button">
            Close
          </button>
        </div>

        <form className="space-y-4" onSubmit={handleSubmit}>
          <div className="grid md:grid-cols-2 gap-4">
            <input
              required
              className="rounded-xl border border-slate-200 px-3 py-2"
              placeholder="Trip title"
              value={title}
              onChange={(event) => setTitle(event.target.value)}
            />
            <input
              required
              className="rounded-xl border border-slate-200 px-3 py-2"
              placeholder="Destination"
              value={destination}
              onChange={(event) => setDestination(event.target.value)}
            />
            <input
              type="date"
              required
              className="rounded-xl border border-slate-200 px-3 py-2"
              value={startDate}
              onChange={(event) => setStartDate(event.target.value)}
            />
            <input
              type="date"
              required
              className="rounded-xl border border-slate-200 px-3 py-2"
              value={endDate}
              onChange={(event) => setEndDate(event.target.value)}
            />
            <input
              type="number"
              min={0}
              required
              className="rounded-xl border border-slate-200 px-3 py-2"
              placeholder="Budget"
              value={budget}
              onChange={(event) => setBudget(Number(event.target.value))}
            />
            <input
              type="number"
              min={1}
              required
              className="rounded-xl border border-slate-200 px-3 py-2"
              placeholder="Max travelers"
              value={maxTravelers}
              onChange={(event) => setMaxTravelers(Number(event.target.value))}
            />
            <input
              className="rounded-xl border border-slate-200 px-3 py-2 md:col-span-2"
              placeholder="Cover image URL"
              value={coverImageUrl}
              onChange={(event) => setCoverImageUrl(event.target.value)}
            />
            <select
              className="rounded-xl border border-slate-200 px-3 py-2"
              value={visibility}
              onChange={(event) => setVisibility(event.target.value as 'PUBLIC' | 'PRIVATE')}
            >
              <option value="PUBLIC">Public</option>
              <option value="PRIVATE">Private</option>
            </select>
          </div>

          <textarea
            required
            className="w-full rounded-xl border border-slate-200 px-3 py-2 min-h-24"
            placeholder="Trip description"
            value={description}
            onChange={(event) => setDescription(event.target.value)}
          />

          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <h4 className="font-semibold">Day-wise itinerary</h4>
              <button
                type="button"
                className="text-sm text-teal-700"
                onClick={() => setItinerary((prev) => [...prev, emptyItineraryItem()])}
              >
                + Add day
              </button>
            </div>

            {itinerary.map((item, index) => (
              <div key={index} className="rounded-xl border border-slate-200 p-3 space-y-2">
                <input
                  type="date"
                  required
                  className="w-full rounded-lg border border-slate-200 px-3 py-2"
                  value={item.date.slice(0, 10)}
                  onChange={(event) => handleItineraryChange(index, { date: event.target.value })}
                />
                <input
                  required
                  className="w-full rounded-lg border border-slate-200 px-3 py-2"
                  placeholder="Day title"
                  value={item.title}
                  onChange={(event) => handleItineraryChange(index, { title: event.target.value })}
                />
                <textarea
                  className="w-full rounded-lg border border-slate-200 px-3 py-2"
                  placeholder="Notes"
                  value={item.notes}
                  onChange={(event) => handleItineraryChange(index, { notes: event.target.value })}
                />
                <input
                  className="w-full rounded-lg border border-slate-200 px-3 py-2"
                  placeholder="Places (comma separated)"
                  value={item.places.join(', ')}
                  onChange={(event) =>
                    handleItineraryChange(index, {
                      places: event.target.value.split(',').map((place) => place.trim())
                    })
                  }
                />
              </div>
            ))}
          </div>

          {error && <p className="text-sm text-red-600">{error}</p>}

          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-xl bg-orange-600 text-white py-3 font-medium hover:bg-orange-700"
          >
            {loading ? 'Creating...' : 'Create Trip'}
          </button>
        </form>
      </div>
    </div>
  );
};
