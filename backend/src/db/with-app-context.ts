import { PoolClient } from 'pg';
import { applyAppContext } from './rls';

export async function withAppContext<T>(
  client: PoolClient,
  userId: string | null,
  role: string | null,
  fn: (client: PoolClient) => Promise<T>
): Promise<T> {
  await applyAppContext(client, userId, role);
  try {
    return await fn(client);
  } finally {
    await applyAppContext(client, null, null);
  }
}
