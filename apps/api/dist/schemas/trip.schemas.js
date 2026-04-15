import Joi from 'joi';
const itineraryItemSchema = Joi.object({
    date: Joi.date().required(),
    title: Joi.string().trim().min(2).max(120).required(),
    notes: Joi.string().allow('').max(1200).default(''),
    places: Joi.array().items(Joi.string().trim().max(120)).default([])
});
export const createTripSchema = Joi.object({
    title: Joi.string().trim().min(2).max(120).required(),
    destination: Joi.string().trim().min(2).max(120).required(),
    startDate: Joi.date().required(),
    endDate: Joi.date().required(),
    budget: Joi.number().min(0).required(),
    maxTravelers: Joi.number().integer().min(1).required(),
    description: Joi.string().trim().min(10).max(2500).required(),
    coverImageUrl: Joi.string().uri().allow('').default(''),
    visibility: Joi.string().valid('PUBLIC', 'PRIVATE').default('PUBLIC'),
    itinerary: Joi.array().items(itineraryItemSchema).min(1).required()
});
export const joinTripSchema = Joi.object({
    inviteCode: Joi.string().trim().max(20).optional()
});
