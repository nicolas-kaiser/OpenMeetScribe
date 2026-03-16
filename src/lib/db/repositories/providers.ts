import { v4 as uuidv4 } from 'uuid';
import type { AuthType, ProviderRecord, ProviderType } from '../../../types';
import { getDatabase } from '../database';

type Scalar = string | number | boolean | null | ArrayBuffer | ArrayBufferView;

function rowToProvider(row: Record<string, Scalar>): ProviderRecord {
  return {
    id: row.id as string,
    type: row.type as ProviderType,
    name: row.name as string,
    baseUrl: row.base_url as string,
    model: row.model as string,
    authType: row.auth_type as AuthType,
    isDefault: (row.is_default as number) === 1,
    createdAt: row.created_at as string,
  };
}

export function getAllProviders(): ProviderRecord[] {
  const db = getDatabase();
  const result = db.executeSync('SELECT * FROM providers ORDER BY created_at');
  return result.rows.map(rowToProvider);
}

export function getProviderById(id: string): ProviderRecord | null {
  const db = getDatabase();
  const result = db.executeSync('SELECT * FROM providers WHERE id = ?', [id]);
  const row = result.rows[0];
  return row ? rowToProvider(row) : null;
}

export function getDefaultProvider(): ProviderRecord | null {
  const db = getDatabase();
  const result = db.executeSync('SELECT * FROM providers WHERE is_default = 1 LIMIT 1');
  const row = result.rows[0];
  return row ? rowToProvider(row) : null;
}

export function createProvider(data: {
  type: ProviderType;
  name: string;
  baseUrl: string;
  model: string;
  authType: AuthType;
  isDefault?: boolean;
}): ProviderRecord {
  const db = getDatabase();
  const id = uuidv4();

  if (data.isDefault) {
    db.executeSync('UPDATE providers SET is_default = 0');
  }

  db.executeSync(
    `INSERT INTO providers (id, type, name, base_url, model, auth_type, is_default)
     VALUES (?, ?, ?, ?, ?, ?, ?)`,
    [id, data.type, data.name, data.baseUrl, data.model, data.authType, data.isDefault ? 1 : 0],
  );

  return getProviderById(id)!;
}

export function updateProvider(
  id: string,
  data: Partial<{
    name: string;
    baseUrl: string;
    model: string;
    authType: AuthType;
    isDefault: boolean;
  }>,
): void {
  const db = getDatabase();
  const fields: string[] = [];
  const values: Scalar[] = [];

  if (data.name !== undefined) { fields.push('name = ?'); values.push(data.name); }
  if (data.baseUrl !== undefined) { fields.push('base_url = ?'); values.push(data.baseUrl); }
  if (data.model !== undefined) { fields.push('model = ?'); values.push(data.model); }
  if (data.authType !== undefined) { fields.push('auth_type = ?'); values.push(data.authType); }
  if (data.isDefault !== undefined) {
    if (data.isDefault) {
      db.executeSync('UPDATE providers SET is_default = 0');
    }
    fields.push('is_default = ?');
    values.push(data.isDefault ? 1 : 0);
  }

  if (fields.length === 0) return;
  values.push(id);

  db.executeSync(`UPDATE providers SET ${fields.join(', ')} WHERE id = ?`, values);
}

export function deleteProvider(id: string): void {
  const db = getDatabase();
  db.executeSync('DELETE FROM providers WHERE id = ?', [id]);
}
