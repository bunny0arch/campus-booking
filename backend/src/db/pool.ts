import { Pool } from 'pg';

export const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  max: Number(process.env.PGPOOL_MAX) || 5,
  idleTimeoutMillis: 10000,
  connectionTimeoutMillis: 3000,
});

pool.on('error', (err) => {
  // eslint-disable-next-line no-console
  console.error('Unexpected postgres client error', err);
});

export async function query(text: string, params?: unknown[]) {
  const start = Date.now();
  try {
    const res = await pool.query(text, params);
    return res;
  } finally {
    // eslint-disable-next-line no-console
    console.debug('executed query', { text: text.substring(0, 60), duration: Date.now() - start });
  }
}

export async function getClient() {
  return pool.connect();
}
