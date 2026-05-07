import React from 'react';
import { View, Text, Pressable, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { Colors, Shadows, Spacing, Typography, StageColors } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { Template } from '@/types';

const SHOOT_TYPE_LABELS = {
  interior: 'Interior',
  exterior: 'Exterior',
  mixed: 'Mixto',
} as const;

const SHOOT_TYPE_ICONS: Record<string, keyof typeof Ionicons.glyphMap> = {
  interior: 'home-outline',
  exterior: 'sunny-outline',
  mixed: 'partly-sunny-outline',
};

interface TemplateCardProps {
  template: Template;
  selectable?: boolean;
  selected?: boolean;
  onSelect?: (template: Template) => void;
}

export function TemplateCard({ template, selectable, selected, onSelect }: TemplateCardProps) {
  const scheme = useColorScheme() ?? 'light';
  const isDark = scheme === 'dark';
  const colors = Colors[isDark ? 'dark' : 'light'];
  const totalItems = template.categories.reduce((acc, cat) => acc + cat.items.length, 0);

  const primaryColor = StageColors.preproduction.primary;

  function handlePress() {
    if (selectable && onSelect) {
      onSelect(template);
    } else {
      router.push(`/template/${template.id}` as never);
    }
  }

  return (
    <Pressable
      onPress={handlePress}
      style={({ pressed }) => [
        styles.card,
        {
          backgroundColor: colors.surface,
          borderColor: selected ? primaryColor : colors.border,
          borderWidth: selected ? 2 : 1,
          ...Shadows.sm,
        },
        pressed && styles.pressed,
      ]}
    >
      {/* Icon + Meta */}
      <View style={[styles.iconBox, { backgroundColor: isDark ? StageColors.preproduction.subtleDark : StageColors.preproduction.subtle }]}>
        <Ionicons name="layers-outline" size={22} color={primaryColor} />
      </View>

      <View style={styles.body}>
        {/* Title row */}
        <View style={styles.titleRow}>
          <Text style={[styles.name, { color: colors.text }]} numberOfLines={1}>
            {template.name}
          </Text>
          {template.isPredefined && (
            <View style={[styles.predefinedBadge, { backgroundColor: isDark ? '#1E1C3A' : '#F0EFFB', borderColor: `${primaryColor}30` }]}>
              <Text style={[styles.predefinedLabel, { color: primaryColor }]}>VISUAVERSO</Text>
            </View>
          )}
        </View>

        {/* Description */}
        {template.description && (
          <Text style={[styles.description, { color: colors.textSecondary }]} numberOfLines={2}>
            {template.description}
          </Text>
        )}

        {/* Foot metadata */}
        <View style={styles.footer}>
          <View style={styles.metaChip}>
            <Ionicons name={SHOOT_TYPE_ICONS[template.shootType]} size={12} color={colors.textTertiary} />
            <Text style={[styles.metaLabel, { color: colors.textTertiary }]}>
              {SHOOT_TYPE_LABELS[template.shootType]}
            </Text>
          </View>
          <View style={styles.metaChip}>
            <Ionicons name="checkbox-outline" size={12} color={colors.textTertiary} />
            <Text style={[styles.metaLabel, { color: colors.textTertiary }]}>
              {totalItems} ítems
            </Text>
          </View>
          <View style={styles.metaChip}>
            <Ionicons name="list-outline" size={12} color={colors.textTertiary} />
            <Text style={[styles.metaLabel, { color: colors.textTertiary }]}>
              {template.categories.length} categorías
            </Text>
          </View>
        </View>
      </View>

      {/* Selection indicator or chevron */}
      {selectable ? (
        <View style={[styles.selector, { borderColor: selected ? primaryColor : colors.border }]}>
          {selected && <View style={[styles.selectorFill, { backgroundColor: primaryColor }]} />}
        </View>
      ) : (
        <Ionicons name="chevron-forward" size={16} color={colors.textTertiary} style={styles.chevron} />
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: 14,
    flexDirection: 'row',
    alignItems: 'flex-start',
    padding: Spacing.base,
    gap: Spacing.md,
    marginBottom: Spacing.md,
    minHeight: 44,
  },
  pressed: {
    opacity: 0.85,
  },
  iconBox: {
    width: 44,
    height: 44,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
  },
  body: {
    flex: 1,
    gap: 4,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    flexWrap: 'wrap',
  },
  name: {
    fontSize: Typography.size.md,
    fontWeight: Typography.weight.semibold,
    flexShrink: 1,
  },
  predefinedBadge: {
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
    borderWidth: 1,
  },
  predefinedLabel: {
    fontSize: 9,
    fontWeight: '700',
    letterSpacing: 0.5,
  },
  description: {
    fontSize: Typography.size.sm,
    lineHeight: 18,
  },
  footer: {
    flexDirection: 'row',
    gap: Spacing.md,
    flexWrap: 'wrap',
    marginTop: 4,
  },
  metaChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
  },
  metaLabel: {
    fontSize: 11,
  },
  selector: {
    width: 20,
    height: 20,
    borderRadius: 999,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
    marginTop: 2,
  },
  selectorFill: {
    width: 10,
    height: 10,
    borderRadius: 999,
  },
  chevron: {
    alignSelf: 'center',
  },
});
