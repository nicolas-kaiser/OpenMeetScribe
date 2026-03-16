import { open, type DB } from '@op-engineering/op-sqlite';
import { CREATE_TABLES_SQL } from './schema';

let db: DB | null = null;

export function getDatabase(): DB {
  if (!db) {
    db = open({ name: 'openmeetscribe.db' });
    db.executeSync('PRAGMA journal_mode = WAL;');
    db.executeSync('PRAGMA foreign_keys = ON;');

    const statements = CREATE_TABLES_SQL
      .split(';')
      .map(s => s.trim())
      .filter(s => s.length > 0);

    for (const statement of statements) {
      db.executeSync(`${statement};`);
    }
  }
  return db;
}

export function closeDatabase(): void {
  if (db) {
    db.close();
    db = null;
  }
}
