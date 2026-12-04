export function logInfo(message, meta = {}) {
  console.log(JSON.stringify({ level: 'info', ts: new Date().toISOString(), message, ...meta }));
}

export function logError(message, meta = {}) {
  console.error(JSON.stringify({ level: 'error', ts: new Date().toISOString(), message, ...meta }));
}

export function requestLogger(req, res, next) {
  const start = Date.now();
  res.on('finish', () => {
    if (process.env.NODE_ENV !== 'test') {
      logInfo('http_request', {
        method: req.method,
        path: req.originalUrl,
        status: res.statusCode,
        ms: Date.now() - start,
      });
    }
  });
  next();
}
