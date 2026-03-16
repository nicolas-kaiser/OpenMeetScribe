import { create } from 'zustand';
import type { Meeting, MeetingStatus, Segment, Protocol } from '../types';
import { meetingsRepo, segmentsRepo, protocolsRepo } from '../lib/db';

interface MeetingStore {
  meetings: Meeting[];
  currentMeeting: Meeting | null;
  segments: Segment[];
  protocols: Protocol[];
  loading: boolean;

  loadMeetings: () => void;
  loadMeeting: (id: string) => void;
  createMeeting: (title: string, date: string, language?: string) => Meeting;
  updateMeeting: (id: string, data: Partial<{ title: string; durationSeconds: number; audioPath: string; status: MeetingStatus; language: string; notes: string }>) => void;
  deleteMeeting: (id: string) => void;

  loadSegments: (meetingId: string) => void;
  insertSegments: (meetingId: string, segments: Array<{ startMs: number; endMs: number; text: string; speaker?: string; confidence?: number }>) => void;
  updateSegmentText: (id: string, text: string) => void;
  updateSegmentSpeaker: (id: string, speaker: string) => void;

  loadProtocols: (meetingId: string) => void;
  addProtocol: (data: { meetingId: string; provider: string; model: string; templateId: string; content: string; tokensInput?: number; tokensOutput?: number; costEstimate?: number }) => Protocol;
  deleteProtocol: (id: string) => void;
}

export const useMeetingStore = create<MeetingStore>((set, get) => ({
  meetings: [],
  currentMeeting: null,
  segments: [],
  protocols: [],
  loading: false,

  loadMeetings: () => {
    const meetings = meetingsRepo.getAllMeetings();
    set({ meetings });
  },

  loadMeeting: (id: string) => {
    const meeting = meetingsRepo.getMeetingById(id);
    set({ currentMeeting: meeting });
    if (meeting) {
      get().loadSegments(id);
      get().loadProtocols(id);
    }
  },

  createMeeting: (title: string, date: string, language?: string) => {
    const meeting = meetingsRepo.createMeeting({ title, date, language });
    get().loadMeetings();
    return meeting;
  },

  updateMeeting: (id: string, data) => {
    meetingsRepo.updateMeeting(id, data);
    if (get().currentMeeting?.id === id) {
      get().loadMeeting(id);
    }
    get().loadMeetings();
  },

  deleteMeeting: (id: string) => {
    meetingsRepo.deleteMeeting(id);
    if (get().currentMeeting?.id === id) {
      set({ currentMeeting: null, segments: [], protocols: [] });
    }
    get().loadMeetings();
  },

  loadSegments: (meetingId: string) => {
    const segments = segmentsRepo.getSegmentsByMeeting(meetingId);
    set({ segments });
  },

  insertSegments: (meetingId, segments) => {
    segmentsRepo.insertSegments(meetingId, segments);
    get().loadSegments(meetingId);
  },

  updateSegmentText: (id: string, text: string) => {
    segmentsRepo.updateSegmentText(id, text);
    const meetingId = get().currentMeeting?.id;
    if (meetingId) get().loadSegments(meetingId);
  },

  updateSegmentSpeaker: (id: string, speaker: string) => {
    segmentsRepo.updateSegmentSpeaker(id, speaker);
    const meetingId = get().currentMeeting?.id;
    if (meetingId) get().loadSegments(meetingId);
  },

  loadProtocols: (meetingId: string) => {
    const protocols = protocolsRepo.getProtocolsByMeeting(meetingId);
    set({ protocols });
  },

  addProtocol: (data) => {
    const protocol = protocolsRepo.createProtocol(data);
    get().loadProtocols(data.meetingId);
    get().updateMeeting(data.meetingId, { status: 'protocoled' });
    return protocol;
  },

  deleteProtocol: (id: string) => {
    protocolsRepo.deleteProtocol(id);
    const meetingId = get().currentMeeting?.id;
    if (meetingId) get().loadProtocols(meetingId);
  },
}));
