export const sanitizeText = (value) => value
    .replace(/<[^>]*>/g, '')
    .replace(/\s+/g, ' ')
    .trim();
