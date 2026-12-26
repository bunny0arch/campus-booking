import { Pool } from 'pg';

export const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  max: 20,
  idleTimeoutMillis: 30000,
  connectionTimeoutMillis: 5000,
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
