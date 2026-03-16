export interface Meeting {
  id: string;
  title: string;
  date: string;
  durationSeconds: number | null;
  audioPath: string | null;
  status: MeetingStatus;
  language: string | null;
  notes: string | null;
  createdAt: string;
  updatedAt: string;
}

export type MeetingStatus = 'recorded' | 'transcribing' | 'transcribed' | 'protocoled';

export interface Segment {
  id: string;
  meetingId: string;
  startMs: number;
  endMs: number;
  text: string;
  speaker: string | null;
  confidence: number | null;
  edited: boolean;
  sortOrder: number;
}

export interface Protocol {
  id: string;
  meetingId: string;
  provider: string;
  model: string;
  templateId: string;
  content: string;
  tokensInput: number | null;
  tokensOutput: number | null;
  costEstimate: number | null;
  createdAt: string;
}

export interface ProviderRecord {
  id: string;
  type: ProviderType;
  name: string;
  baseUrl: string;
  model: string;
  authType: AuthType;
  isDefault: boolean;
  createdAt: string;
}

export interface Template {
  id: string;
  name: string;
  systemPrompt: string;
  isBuiltin: boolean;
  language: string;
  sortOrder: number;
  createdAt: string;
}

export type ProviderType = 'anthropic' | 'mistral' | 'deepseek' | 'qwen' | 'gemini' | 'custom';
export type AuthType = 'bearer' | 'x-api-key' | 'query-param' | 'none';

export type SupportedLanguage = 'en' | 'fr' | 'de';
