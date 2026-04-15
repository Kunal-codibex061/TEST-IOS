export type Role = 'USER' | 'ADMIN';

export type User = {
  id: string;
  email: string;
  role: Role;
};

export type ItineraryItem = {
  date: string;
  title: string;
  notes: string;
  places: string[];
};

export type Trip = {
  _id: string;
  title: string;
  destination: string;
  startDate: string;
  endDate: string;
  budget: number;
  maxTravelers: number;
  description: string;
  coverImageUrl: string;
  visibility: 'PUBLIC' | 'PRIVATE';
  inviteCode?: string;
  hostId: { _id: string; email: string } | string;
  members: string[];
  itinerary: ItineraryItem[];
  createdAt: string;
};

export type ChatMessage = {
  _id: string;
  tripId: string;
  userId: { _id: string; email: string } | string;
  message: string;
  createdAt: string;
};
