import { v4 as uuidv4 } from 'uuid';
import type { Meeting, MeetingStatus } from '../../../types';
import { getDatabase } from '../database';

type Scalar = string | number | boolean | null | ArrayBuffer | ArrayBufferView;

function rowToMeeting(row: Record<string, Scalar>): Meeting {
  return {
    id: row.id as string,
    title: row.title as string,
    date: row.date as string,
    durationSeconds: row.duration_seconds as number | null,
    audioPath: row.audio_path as string | null,
    status: row.status as MeetingStatus,
    language: row.language as string | null,
    notes: row.notes as string | null,
    createdAt: row.created_at as string,
    updatedAt: row.updated_at as string,
  };
}

export function getAllMeetings(): Meeting[] {
  const db = getDatabase();
  const result = db.executeSync('SELECT * FROM meetings ORDER BY date DESC, created_at DESC');
  return result.rows.map(rowToMeeting);
}

export function getMeetingById(id: string): Meeting | null {
  const db = getDatabase();
  const result = db.executeSync('SELECT * FROM meetings WHERE id = ?', [id]);
  const row = result.rows[0];
  return row ? rowToMeeting(row) : null;
}

export function createMeeting(data: {
  title: string;
  date: string;
  language?: string;
  notes?: string;
}): Meeting {
  const db = getDatabase();
  const id = uuidv4();
  const now = new Date().toISOString();

  db.executeSync(
    `INSERT INTO meetings (id, title, date, language, notes, created_at, updated_at)
     VALUES (?, ?, ?, ?, ?, ?, ?)`,
    [id, data.title, data.date, data.language ?? null, data.notes ?? null, now, now],
  );

  return getMeetingById(id)!;
}

export function updateMeeting(
  id: string,
  data: Partial<{
    title: string;
    durationSeconds: number;
    audioPath: string;
    status: MeetingStatus;
    language: string;
    notes: string;
  }>,
): void {
  const db = getDatabase();
  const fields: string[] = [];
  const values: Scalar[] = [];

  if (data.title !== undefined) { fields.push('title = ?'); values.push(data.title); }
  if (data.durationSeconds !== undefined) { fields.push('duration_seconds = ?'); values.push(data.durationSeconds); }
  if (data.audioPath !== undefined) { fields.push('audio_path = ?'); values.push(data.audioPath); }
  if (data.status !== undefined) { fields.push('status = ?'); values.push(data.status); }
  if (data.language !== undefined) { fields.push('language = ?'); values.push(data.language); }
  if (data.notes !== undefined) { fields.push('notes = ?'); values.push(data.notes); }

  if (fields.length === 0) return;

  fields.push("updated_at = datetime('now')");
  values.push(id);

  db.executeSync(`UPDATE meetings SET ${fields.join(', ')} WHERE id = ?`, values);
}

export function deleteMeeting(id: string): void {
  const db = getDatabase();
  db.executeSync('DELETE FROM meetings WHERE id = ?', [id]);
}
