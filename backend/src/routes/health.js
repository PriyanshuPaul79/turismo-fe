/**
 * Health check router.
 *
 * GET /api/health
 * Returns application status, version, and uptime.
 * No authentication required — used by load balancers and monitoring.
 */

'use strict';

const { Router } = require('express');
const mongoose = require('mongoose');

const router = Router();

router.get('/', (_req, res) => {
  const dbState = mongoose.connection.readyState;
  // 0 = disconnected, 1 = connected, 2 = connecting, 3 = disconnecting
  const dbStatus = dbState === 1 ? 'connected' : 'unavailable';

  const status = dbState === 1 ? 'ok' : 'degraded';
  const httpStatus = dbState === 1 ? 200 : 503;

  res.status(httpStatus).json({
    success: true,
    data: {
      status,
      version: process.env.npm_package_version || '1.0.0',
      uptime: Math.floor(process.uptime()),
      timestamp: new Date().toISOString(),
      services: {
        database: dbStatus,
      },
    },
    error: null,
  });
});

module.exports = router;
