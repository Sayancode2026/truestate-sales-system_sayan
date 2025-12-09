import pg from 'pg';
import dotenv from 'dotenv';

dotenv.config();

const { Pool } = pg;

const isProduction = process.env.NODE_ENV === 'production' || process.env.VERCEL;

const connectionConfig = {
  connectionString: process.env.DATABASE_URL,
  ssl: isProduction ? { rejectUnauthorized: false } : false,
  max: 20, // Reduced for serverless
  idleTimeoutMillis: 30000,
  connectionTimeoutMillis: 2000, // Fail fast
};

// Fallback to individual parameters if DATABASE_URL is not set (legacy support)
if (!process.env.DATABASE_URL) {
  Object.assign(connectionConfig, {
    user: process.env.DB_USER || 'postgres',
    host: process.env.DB_HOST || 'localhost',
    database: process.env.DB_NAME,
    password: process.env.DB_PASSWORD,
    port: process.env.DB_PORT || 5432,
    ssl: { rejectUnauthorized: false } // Default to loose SSL for RDS/cloud DBs
  });
}

const pool = new Pool(connectionConfig);

pool.on('error', (err, client) => {
  console.error('Unexpected database pool error:', err);
});

export default pool;
