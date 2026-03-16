import { v4 as uuidv4 } from 'uuid';
import type { Segment } from '../../../types';
import { getDatabase } from '../database';

type Scalar = string | number | boolean | null | ArrayBuffer | ArrayBufferView;

function rowToSegment(row: Record<string, Scalar>): Segment {
  return {
    id: row.id as string,
    meetingId: row.meeting_id as string,
    startMs: row.start_ms as number,
    endMs: row.end_ms as number,
    text: row.text as string,
    speaker: row.speaker as string | null,
    confidence: row.confidence as number | null,
    edited: (row.edited as number) === 1,
    sortOrder: row.sort_order as number,
  };
}

export function getSegmentsByMeeting(meetingId: string): Segment[] {
  const db = getDatabase();
  const result = db.executeSync(
    'SELECT * FROM segments WHERE meeting_id = ? ORDER BY sort_order',
    [meetingId],
  );
  return result.rows.map(rowToSegment);
}

export function insertSegments(meetingId: string, segments: Array<{
  startMs: number;
  endMs: number;
  text: string;
  speaker?: string;
  confidence?: number;
}>): void {
  const db = getDatabase();

  for (let i = 0; i < segments.length; i++) {
    const seg = segments[i];
    db.executeSync(
      `INSERT INTO segments (id, meeting_id, start_ms, end_ms, text, speaker, confidence, sort_order)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      [uuidv4(), meetingId, seg.startMs, seg.endMs, seg.text, seg.speaker ?? null, seg.confidence ?? null, i],
    );
  }
}

export function updateSegmentText(id: string, text: string): void {
  const db = getDatabase();
  db.executeSync('UPDATE segments SET text = ?, edited = 1 WHERE id = ?', [text, id]);
}

export function updateSegmentSpeaker(id: string, speaker: string): void {
  const db = getDatabase();
  db.executeSync('UPDATE segments SET speaker = ? WHERE id = ?', [speaker, id]);
}

export function deleteSegmentsByMeeting(meetingId: string): void {
  const db = getDatabase();
  db.executeSync('DELETE FROM segments WHERE meeting_id = ?', [meetingId]);
}
