import mongoose, { Schema, type InferSchemaType } from 'mongoose';

const itineraryItemSchema = new Schema(
  {
    date: { type: Date, required: true },
    title: { type: String, required: true, trim: true, maxlength: 120 },
    notes: { type: String, default: '', maxlength: 1200 },
    places: [{ type: String, trim: true, maxlength: 120 }]
  },
  { _id: false }
);

const tripSchema = new Schema(
  {
    title: { type: String, required: true, trim: true, maxlength: 120 },
    destination: { type: String, required: true, trim: true, maxlength: 120 },
    startDate: { type: Date, required: true },
    endDate: { type: Date, required: true },
    budget: { type: Number, required: true, min: 0 },
    maxTravelers: { type: Number, required: true, min: 1 },
    description: { type: String, required: true, maxlength: 2500 },
    coverImageUrl: { type: String, default: '' },
    visibility: {
      type: String,
      enum: ['PUBLIC', 'PRIVATE'],
      default: 'PUBLIC'
    },
    inviteCode: { type: String, default: '' },
    hostId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    members: [{ type: Schema.Types.ObjectId, ref: 'User' }],
    itinerary: { type: [itineraryItemSchema], default: [] }
  },
  { timestamps: true }
);

tripSchema.index({ destination: 1, startDate: 1 });
tripSchema.index({ visibility: 1, startDate: -1 });

export type TripDoc = InferSchemaType<typeof tripSchema> & { _id: mongoose.Types.ObjectId };

export const TripModel = mongoose.model('Trip', tripSchema);
