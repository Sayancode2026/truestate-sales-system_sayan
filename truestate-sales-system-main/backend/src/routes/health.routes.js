import express from 'express';
import pool from '../database/db.js';

const router = express.Router();

router.get('/', async (req, res) => {
  try {
    // Determine timeout based on environment (shorter for serverless)
    const timeoutPromise = new Promise((_, reject) =>
      setTimeout(() => reject(new Error('Database timeout')), 3000)
    );

    const dbPromise = pool.query('SELECT 1'); // Simple heartbeat, faster than COUNT(*)

    // Race the DB query against the timeout
    await Promise.race([dbPromise, timeoutPromise]);

    // If we get here, DB is responsive
    res.json({
      status: 'healthy',
      timestamp: new Date().toISOString(),
      database: 'connected',
      environment: process.env.VERCEL ? 'vercel' : 'local',
      version: '1.0.0'
    });
  } catch (error) {
    console.error('Health check failed:', error);
    res.status(503).json({
      status: 'degraded', // Changed from unhealthy to indicate app is up but DB might be down
      timestamp: new Date().toISOString(),
      database: 'disconnected',
      error: error.message,
      tip: 'Check your AWS RDS Security Group to allow 0.0.0.0/0 or Vercel IPs'
    });
  }
});

export default router;
