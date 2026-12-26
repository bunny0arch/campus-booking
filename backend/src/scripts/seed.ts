import { pool } from '../db/pool';
import * as fs from 'fs';
import * as path from 'path';

async function run() {
  const seedDir = path.join(__dirname, '../../db/migrations');
  const file = path.join(seedDir, '002_seed_data.sql');
  const sql = fs.readFileSync(file, 'utf8');
  // eslint-disable-next-line no-console
  console.log('Seeding demo data...');
  await pool.query(sql);
  // eslint-disable-next-line no-console
  console.log('Seed complete');
  await pool.end();
}

run().catch((err) => {
  // eslint-disable-next-line no-console
  console.error('Seed failed', err);
  process.exit(1);
});
