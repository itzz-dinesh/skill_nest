import { logError } from '../config/logger.js';

export class HttpError extends Error {
  constructor(status, message, details = null) {
    super(message);
    this.status = status;
    this.details = details;
  }
}

export function notFoundHandler(req, res) {
  res.status(404).json({ error: `Endpoint not found: ${req.method} ${req.originalUrl}` });
}

export function errorHandler(err, req, res, _next) {
  const status = err.status || 500;
  if (status >= 500) {
    logError('unhandled_error', { path: req.originalUrl, error: err.message });
  }
  res.status(status).json({
    error: err.message || 'Internal server error',
    ...(err.details ? { details: err.details } : {}),
  });
}

export function sanitizeString(val, maxLen = 4000) {
  if (typeof val !== 'string') return '';
  return val.trim().slice(0, maxLen);
}
