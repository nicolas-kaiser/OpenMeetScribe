export type RootStackParamList = {
  Home: undefined;
  Recording: undefined;
  MeetingDetail: { meetingId: string };
  Transcription: { meetingId: string };
  Protocol: { meetingId: string };
  Settings: undefined;
  Providers: undefined;
  AddProvider: undefined;
  ModelDownload: undefined;
};

declare global {
  namespace ReactNavigation {
    interface RootParamList extends RootStackParamList {}
  }
}
