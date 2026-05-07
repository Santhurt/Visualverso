import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Colors, StageColors } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { StageKey } from '@/constants/theme';

interface ProgressBarProps {
  value: number; // 0-100
  stage?: StageKey;
  showLabel?: boolean;
  size?: 'sm' | 'md' | 'lg';
}

export function ProgressBar({
  value,
  stage = 'production',
  showLabel = true,
  size = 'md',
}: ProgressBarProps) {
  const scheme = useColorScheme() ?? 'light';
  const isDark = scheme === 'dark';
  const colors = Colors[isDark ? 'dark' : 'light'];
  const stageColor = StageColors[stage].primary;

  const trackHeight = size === 'sm' ? 4 : size === 'lg' ? 10 : 6;
  const clampedValue = Math.min(100, Math.max(0, value));

  const trackBg = isDark ? colors.border : colors.border;
  const fillColor = clampedValue === 100 ? StageColors.production.primary : stageColor;

  return (
    <View style={styles.container}>
      <View style={[styles.track, { height: trackHeight, backgroundColor: trackBg }]}>
        <View
          style={[
            styles.fill,
            {
              width: `${clampedValue}%`,
              backgroundColor: fillColor,
              height: trackHeight,
            },
          ]}
        />
      </View>
      {showLabel && (
        <Text style={[styles.label, { color: colors.textSecondary }]}>
          {clampedValue}%
        </Text>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  track: {
    flex: 1,
    borderRadius: 999,
    overflow: 'hidden',
    backgroundColor: '#E4E4EC',
  },
  fill: {
    borderRadius: 999,
  },
  label: {
    fontSize: 12,
    fontWeight: '600',
    minWidth: 30,
  },
});
