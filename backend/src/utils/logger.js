/**
 * Winston logger utility.
 *
 * Provides structured JSON logging in production and
 * human-readable coloured output in development.
 */

'use strict';

const { createLogger, format, transports } = require('winston');

const isProd = process.env.NODE_ENV === 'production';

const logger = createLogger({
  level: process.env.LOG_LEVEL || (isProd ? 'info' : 'debug'),
  format: isProd
    ? format.combine(format.timestamp(), format.errors({ stack: true }), format.json())
    : format.combine(
        format.colorize(),
        format.timestamp({ format: 'HH:mm:ss' }),
        format.errors({ stack: true }),
        format.printf(({ timestamp, level, message, stack }) =>
          stack ? `${timestamp} [${level}] ${message}\n${stack}` : `${timestamp} [${level}] ${message}`
        )
      ),
  transports: [new transports.Console()],
});

// Convenience method for HTTP request logs (morgan stream)
logger.http = (message) => logger.log('http', message);

module.exports = logger;
