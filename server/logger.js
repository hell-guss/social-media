import winston from 'winston';
import Rollbar from 'rollbar';
import * as Sentry from '@sentry/node';

const logger = winston.createLogger({
  level: 'info',
  transports: [new winston.transports.Console({ format: winston.format.simple() })]
});

const rollbar = process.env.ROLLOBAR_TOKEN ? new Rollbar({ accessToken: process.env.ROLLOBAR_TOKEN, captureUncaught: true, captureUnhandledRejections: true }) : null;
if (process.env.SENTRY_DSN) {
  Sentry.init({ dsn: process.env.SENTRY_DSN });
}

export function logError(err) {
  console.error(err);
  logger.error(err.stack || String(err));
  rollbar?.error(err);
  process.env.SENTRY_DSN && Sentry.captureException(err);
}

export default logger;
