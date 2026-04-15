import morgan from 'morgan';

const redactToken = (value: string) =>
  value.replace(/Bearer\s+[A-Za-z0-9\-_.]+/g, 'Bearer [REDACTED]');

morgan.token('safe-url', (req) => {
  const originalUrl = 'originalUrl' in req ? String((req as { originalUrl: string }).originalUrl) : '';
  return redactToken(originalUrl);
});

export const requestLogger = morgan(':method :safe-url :status :res[content-length] - :response-time ms');
