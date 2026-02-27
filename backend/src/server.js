/**
 * Turismo Backend — HTTP Server Entry Point
 *
 * Loads environment variables, connects to MongoDB, and starts the HTTP server.
 * Handles graceful shutdown on SIGTERM / SIGINT.
 */

'use strict';

require('dotenv').config();

const app = require('./app');
const connectDB = require('./config/database');
const logger = require('./utils/logger');

const PORT = process.env.PORT || 4000;

async function startServer() {
  await connectDB();

  const server = app.listen(PORT, () => {
    logger.info(`Turismo API running on port ${PORT} [${process.env.NODE_ENV || 'development'}]`);
  });

  // ── Graceful shutdown ───────────────────────────────────────────────────────
  const shutdown = (signal) => {
    logger.info(`${signal} received — shutting down gracefully`);
    server.close(() => {
      logger.info('HTTP server closed');
      process.exit(0);
    });

    // Force exit if server hasn't closed within 10 seconds
    setTimeout(() => {
      logger.error('Forcing exit after timeout');
      process.exit(1);
    }, 10_000);
  };

  process.on('SIGTERM', () => shutdown('SIGTERM'));
  process.on('SIGINT', () => shutdown('SIGINT'));

  process.on('unhandledRejection', (reason) => {
    logger.error('Unhandled Promise Rejection:', reason);
    shutdown('unhandledRejection');
  });
}

startServer();
