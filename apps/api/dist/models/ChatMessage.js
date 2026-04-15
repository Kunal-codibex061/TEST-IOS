import mongoose, { Schema } from 'mongoose';
const chatMessageSchema = new Schema({
    tripId: { type: Schema.Types.ObjectId, ref: 'Trip', required: true, index: true },
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    message: { type: String, required: true, trim: true, maxlength: 1000 }
}, { timestamps: true });
chatMessageSchema.index({ tripId: 1, createdAt: -1 });
export const ChatMessageModel = mongoose.model('ChatMessage', chatMessageSchema);
