import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { StageColors, StageLabels, StageKey } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';

interface StageBadgeProps {
  stage: StageKey;
  size?: 'sm' | 'md';
}

export function StageBadge({ stage, size = 'md' }: StageBadgeProps) {
  const scheme = useColorScheme() ?? 'light';
  const isDark = scheme === 'dark';
  const colors = StageColors[stage];

  const bg = isDark ? colors.subtleDark : colors.subtle;
  const textColor = isDark ? colors.textDark : colors.text;
  const borderColor = isDark
    ? `${colors.primary}40`
    : `${colors.primary}30`;

  return (
    <View
      style={[
        styles.badge,
        size === 'sm' ? styles.sm : styles.md,
        { backgroundColor: bg, borderColor },
      ]}
    >
      <Text
        style={[
          styles.label,
          size === 'sm' ? styles.labelSm : styles.labelMd,
          { color: textColor },
        ]}
        numberOfLines={1}
      >
        {StageLabels[stage]}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    borderRadius: 999,
    borderWidth: 1,
    alignSelf: 'flex-start',
  },
  sm: {
    paddingHorizontal: 8,
    paddingVertical: 2,
  },
  md: {
    paddingHorizontal: 10,
    paddingVertical: 4,
  },
  label: {
    fontWeight: '600',
  },
  labelSm: {
    fontSize: 11,
  },
  labelMd: {
    fontSize: 12,
  },
});
