import { v4 as uuidv4 } from 'uuid';
import type { Template } from '../../../types';
import { getDatabase } from '../database';

type Scalar = string | number | boolean | null | ArrayBuffer | ArrayBufferView;

function rowToTemplate(row: Record<string, Scalar>): Template {
  return {
    id: row.id as string,
    name: row.name as string,
    systemPrompt: row.system_prompt as string,
    isBuiltin: (row.is_builtin as number) === 1,
    language: row.language as string,
    sortOrder: row.sort_order as number,
    createdAt: row.created_at as string,
  };
}

export function getAllTemplates(language?: string): Template[] {
  const db = getDatabase();
  let query = 'SELECT * FROM templates';
  const params: string[] = [];

  if (language) {
    query += ' WHERE language = ?';
    params.push(language);
  }

  query += ' ORDER BY sort_order, created_at';
  const result = db.executeSync(query, params);
  return result.rows.map(rowToTemplate);
}

export function getTemplateById(id: string): Template | null {
  const db = getDatabase();
  const result = db.executeSync('SELECT * FROM templates WHERE id = ?', [id]);
  const row = result.rows[0];
  return row ? rowToTemplate(row) : null;
}

export function createTemplate(data: {
  name: string;
  systemPrompt: string;
  language: string;
  isBuiltin?: boolean;
  sortOrder?: number;
}): Template {
  const db = getDatabase();
  const id = uuidv4();

  db.executeSync(
    `INSERT INTO templates (id, name, system_prompt, is_builtin, language, sort_order)
     VALUES (?, ?, ?, ?, ?, ?)`,
    [id, data.name, data.systemPrompt, data.isBuiltin ? 1 : 0, data.language, data.sortOrder ?? 0],
  );

  return getTemplateById(id)!;
}

export function updateTemplate(
  id: string,
  data: Partial<{ name: string; systemPrompt: string; language: string; sortOrder: number }>,
): void {
  const db = getDatabase();
  const fields: string[] = [];
  const values: Scalar[] = [];

  if (data.name !== undefined) { fields.push('name = ?'); values.push(data.name); }
  if (data.systemPrompt !== undefined) { fields.push('system_prompt = ?'); values.push(data.systemPrompt); }
  if (data.language !== undefined) { fields.push('language = ?'); values.push(data.language); }
  if (data.sortOrder !== undefined) { fields.push('sort_order = ?'); values.push(data.sortOrder); }

  if (fields.length === 0) return;
  values.push(id);

  db.executeSync(`UPDATE templates SET ${fields.join(', ')} WHERE id = ?`, values);
}

export function deleteTemplate(id: string): void {
  const db = getDatabase();
  db.executeSync('DELETE FROM templates WHERE id = ? AND is_builtin = 0', [id]);
}
