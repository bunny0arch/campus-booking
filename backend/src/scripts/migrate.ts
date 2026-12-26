import { pool } from '../db/pool';
import * as fs from 'fs';
import * as path from 'path';

async function run() {
  const migrationDir = path.join(__dirname, '../../db/migrations');
  const files = fs.readdirSync(migrationDir).filter((f) => f.endsWith('.sql')).sort();
  for (const file of files) {
    const sql = fs.readFileSync(path.join(migrationDir, file), 'utf8');
    // eslint-disable-next-line no-console
    console.log(`Applying migration: ${file}`);
    await pool.query(sql);
  }
  // eslint-disable-next-line no-console
  console.log('Migrations complete');
  await pool.end();
}

run().catch((err) => {
  // eslint-disable-next-line no-console
  console.error('Migration failed', err);
  process.exit(1);
});
