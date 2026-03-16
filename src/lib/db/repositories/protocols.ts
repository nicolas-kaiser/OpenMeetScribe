import { v4 as uuidv4 } from 'uuid';
import type { Protocol } from '../../../types';
import { getDatabase } from '../database';

type Scalar = string | number | boolean | null | ArrayBuffer | ArrayBufferView;

function rowToProtocol(row: Record<string, Scalar>): Protocol {
  return {
    id: row.id as string,
    meetingId: row.meeting_id as string,
    provider: row.provider as string,
    model: row.model as string,
    templateId: row.template_id as string,
    content: row.content as string,
    tokensInput: row.tokens_input as number | null,
    tokensOutput: row.tokens_output as number | null,
    costEstimate: row.cost_estimate as number | null,
    createdAt: row.created_at as string,
  };
}

export function getProtocolsByMeeting(meetingId: string): Protocol[] {
  const db = getDatabase();
  const result = db.executeSync(
    'SELECT * FROM protocols WHERE meeting_id = ? ORDER BY created_at DESC',
    [meetingId],
  );
  return result.rows.map(rowToProtocol);
}

export function createProtocol(data: {
  meetingId: string;
  provider: string;
  model: string;
  templateId: string;
  content: string;
  tokensInput?: number;
  tokensOutput?: number;
  costEstimate?: number;
}): Protocol {
  const db = getDatabase();
  const id = uuidv4();

  db.executeSync(
    `INSERT INTO protocols (id, meeting_id, provider, model, template_id, content, tokens_input, tokens_output, cost_estimate)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      id, data.meetingId, data.provider, data.model, data.templateId,
      data.content, data.tokensInput ?? null, data.tokensOutput ?? null, data.costEstimate ?? null,
    ],
  );

  const result = db.executeSync('SELECT * FROM protocols WHERE id = ?', [id]);
  return rowToProtocol(result.rows[0]);
}

export function deleteProtocol(id: string): void {
  const db = getDatabase();
  db.executeSync('DELETE FROM protocols WHERE id = ?', [id]);
}
