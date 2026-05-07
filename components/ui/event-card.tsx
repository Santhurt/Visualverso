import React from 'react';
import { View, Text, Pressable, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { Colors, Shadows, Spacing, Typography, StageColors } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { ProductionEvent, computeEventProgress } from '@/types';
import { StageBadge } from './stage-badge';
import { ProgressBar } from './progress-bar';

interface EventCardProps {
  event: ProductionEvent;
  compact?: boolean;
}

export function EventCard({ event, compact = false }: EventCardProps) {
  const scheme = useColorScheme() ?? 'light';
  const isDark = scheme === 'dark';
  const colors = Colors[isDark ? 'dark' : 'light'];
  const progress = computeEventProgress(event);
  const stageColor = StageColors[event.stage].primary;

  const formattedDate = new Date(event.startDate + 'T12:00:00').toLocaleDateString('es-MX', {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
  });

  return (
    <Pressable
      onPress={() => router.push(`/event/${event.id}` as never)}
      style={({ pressed }) => [
        styles.card,
        {
          backgroundColor: colors.surface,
          borderColor: colors.border,
          ...Shadows.md,
        },
        pressed && styles.pressed,
      ]}
    >
      {/* Stage accent line */}
      <View style={[styles.accentBar, { backgroundColor: stageColor }]} />

      <View style={styles.content}>
        {/* Header row */}
        <View style={styles.header}>
          <View style={styles.titleGroup}>
            <Text style={[styles.name, { color: colors.text }]} numberOfLines={1}>
              {event.name}
            </Text>
            <StageBadge stage={event.stage} size="sm" />
          </View>
          <Ionicons name="chevron-forward" size={16} color={colors.textTertiary} />
        </View>

        {/* Meta row */}
        <View style={styles.meta}>
          <View style={styles.metaItem}>
            <Ionicons name="calendar-outline" size={13} color={colors.textSecondary} />
            <Text style={[styles.metaText, { color: colors.textSecondary }]}>{formattedDate}</Text>
          </View>
          {event.startTime && (
            <View style={styles.metaItem}>
              <Ionicons name="time-outline" size={13} color={colors.textSecondary} />
              <Text style={[styles.metaText, { color: colors.textSecondary }]}>{event.startTime}</Text>
            </View>
          )}
          {event.location && (
            <View style={styles.metaItem}>
              <Ionicons name="location-outline" size={13} color={colors.textSecondary} />
              <Text style={[styles.metaText, { color: colors.textSecondary }]} numberOfLines={1}>
                {event.location}
              </Text>
            </View>
          )}
        </View>

        {/* Progress */}
        {!compact && (
          <View style={styles.progressRow}>
            <ProgressBar value={progress.percentage} stage={event.stage} size="sm" />
            {progress.percentage === 100 && (
              <View style={styles.readyBadge}>
                <Ionicons name="checkmark-circle" size={14} color={StageColors.production.primary} />
                <Text style={[styles.readyText, { color: StageColors.production.text }]}>Listo</Text>
              </View>
            )}
          </View>
        )}
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: 14,
    borderWidth: 1,
    flexDirection: 'row',
    overflow: 'hidden',
    marginBottom: Spacing.md,
    minHeight: 44,
  },
  pressed: {
    opacity: 0.85,
    transform: [{ scale: 0.99 }],
  },
  accentBar: {
    width: 4,
  },
  content: {
    flex: 1,
    padding: Spacing.base,
    gap: Spacing.sm,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: Spacing.sm,
  },
  titleGroup: {
    flex: 1,
    gap: 5,
  },
  name: {
    fontSize: Typography.size.md,
    fontWeight: Typography.weight.semibold,
    lineHeight: 22,
  },
  meta: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.md,
  },
  metaItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  metaText: {
    fontSize: Typography.size.sm,
  },
  progressRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
  },
  readyBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
  },
  readyText: {
    fontSize: 12,
    fontWeight: '600',
  },
});
