import type { SupportedLanguage } from '../../types';
import { getDatabase } from '../db/database';
import { getBuiltinTemplatesForLanguage } from './builtin';

const SEED_LANGUAGES: SupportedLanguage[] = ['en', 'fr', 'de'];

export function seedBuiltinTemplates(): void {
  const db = getDatabase();

  // Check if templates already seeded
  const result = db.executeSync('SELECT COUNT(*) as count FROM templates WHERE is_builtin = 1');
  const count = (result.rows[0]?.count as number) ?? 0;
  if (count > 0) return;

  for (const lang of SEED_LANGUAGES) {
    const templates = getBuiltinTemplatesForLanguage(lang);
    for (const tpl of templates) {
      db.executeSync(
        `INSERT INTO templates (id, name, system_prompt, is_builtin, language, sort_order)
         VALUES (?, ?, ?, 1, ?, ?)`,
        [tpl.id, tpl.name, tpl.systemPrompt, tpl.language, tpl.sortOrder],
      );
    }
  }
}
