import React from 'react';
import { StyleSheet } from 'react-native';
import { Chip } from 'react-native-paper';
import { useTranslation } from 'react-i18next';
import type { MeetingStatus } from '../types';

const STATUS_COLORS: Record<MeetingStatus, string> = {
  recorded: '#2196F3',
  transcribing: '#FF9800',
  transcribed: '#4CAF50',
  protocoled: '#9C27B0',
};

interface StatusChipProps {
  status: MeetingStatus;
}

export function StatusChip({ status }: StatusChipProps) {
  const { t } = useTranslation();

  return (
    <Chip
      compact
      style={{ backgroundColor: STATUS_COLORS[status] + '20' }}
      textStyle={[styles.chipText, { color: STATUS_COLORS[status] }]}
    >
      {t(`meeting.${status}`)}
    </Chip>
  );
}

const styles = StyleSheet.create({
  chipText: {
    fontSize: 12,
  },
});
