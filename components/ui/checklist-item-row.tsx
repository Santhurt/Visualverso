import React, { useState } from 'react';
import { View, Text, Pressable, TextInput, StyleSheet, Animated } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Colors, Spacing, Typography, StatusColors } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { ChecklistItem, ItemStatus } from '@/types';

const STATUS_CYCLE: ItemStatus[] = ['pending', 'verified', 'not_applicable'];

const STATUS_CONFIG = {
  pending: {
    icon: 'ellipse-outline' as keyof typeof Ionicons.glyphMap,
    color: StatusColors.pending,
    bg: StatusColors.pendingBg,
    label: 'Pendiente',
  },
  verified: {
    icon: 'checkmark-circle' as keyof typeof Ionicons.glyphMap,
    color: StatusColors.verified,
    bg: StatusColors.verifiedBg,
    label: 'Verificado',
  },
  not_applicable: {
    icon: 'remove-circle' as keyof typeof Ionicons.glyphMap,
    color: StatusColors.notApplicable,
    bg: StatusColors.notApplicableBg,
    label: 'No aplica',
  },
};

interface ChecklistItemRowProps {
  item: ChecklistItem;
  onStatusChange: (item: ChecklistItem) => void;
  onNoteChange: (item: ChecklistItem) => void;
}

export function ChecklistItemRow({ item, onStatusChange, onNoteChange }: ChecklistItemRowProps) {
  const scheme = useColorScheme() ?? 'light';
  const isDark = scheme === 'dark';
  const colors = Colors[isDark ? 'dark' : 'light'];
  const [showNote, setShowNote] = useState(false);
  const [note, setNote] = useState(item.note ?? '');

  const statusConfig = STATUS_CONFIG[item.status];

  function cycleStatus() {
    const currentIndex = STATUS_CYCLE.indexOf(item.status);
    const nextStatus = STATUS_CYCLE[(currentIndex + 1) % STATUS_CYCLE.length];
    onStatusChange({ ...item, status: nextStatus });
  }

  function submitNote() {
    const trimmed = note.trim();
    onNoteChange({ ...item, note: trimmed || null });
    setShowNote(false);
  }

  const isCompleted = item.status !== 'pending';

  return (
    <View style={[styles.container, { borderBottomColor: colors.border }]}>
      {/* Main row */}
      <View style={styles.row}>
        {/* Status toggle */}
        <Pressable
          onPress={cycleStatus}
          style={({ pressed }) => [styles.statusBtn, pressed && { opacity: 0.7 }]}
          hitSlop={8}
        >
          <Ionicons name={statusConfig.icon} size={24} color={statusConfig.color} />
        </Pressable>

        {/* Item name */}
        <Pressable style={styles.nameBtn} onPress={cycleStatus}>
          <Text
            style={[
              styles.name,
              { color: isCompleted ? colors.textTertiary : colors.text },
              item.status === 'not_applicable' && styles.strikeThrough,
            ]}
            numberOfLines={2}
          >
            {item.name}
          </Text>
        </Pressable>

        {/* Actions */}
        <View style={styles.actions}>
          {item.note && !showNote && (
            <Ionicons name="chatbubble-outline" size={16} color={colors.textTertiary} />
          )}
          <Pressable
            onPress={() => setShowNote(!showNote)}
            hitSlop={8}
            style={({ pressed }) => [pressed && { opacity: 0.6 }]}
          >
            <Ionicons
              name={showNote ? 'close-outline' : 'create-outline'}
              size={18}
              color={colors.textSecondary}
            />
          </Pressable>
        </View>
      </View>

      {/* Note field */}
      {showNote && (
        <View style={styles.noteContainer}>
          <TextInput
            value={note}
            onChangeText={setNote}
            onSubmitEditing={submitNote}
            onBlur={submitNote}
            placeholder="Añadir observación..."
            placeholderTextColor={colors.textTertiary}
            style={[
              styles.noteInput,
              {
                color: colors.text,
                backgroundColor: isDark ? colors.border : '#F8F8FC',
                borderColor: colors.border,
              },
            ]}
            multiline
            returnKeyType="done"
            autoFocus
          />
        </View>
      )}

      {/* Existing note display */}
      {item.note && !showNote && (
        <Pressable onPress={() => setShowNote(true)} style={styles.noteDisplay}>
          <Text style={[styles.noteText, { color: colors.textSecondary }]}>
            {item.note}
          </Text>
        </Pressable>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    borderBottomWidth: StyleSheet.hairlineWidth,
    paddingVertical: 2,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: Spacing.sm,
    paddingHorizontal: Spacing.base,
    gap: Spacing.md,
    minHeight: 44,
  },
  statusBtn: {
    width: 32,
    alignItems: 'center',
    justifyContent: 'center',
  },
  nameBtn: {
    flex: 1,
  },
  name: {
    fontSize: Typography.size.base,
    lineHeight: 22,
  },
  strikeThrough: {
    textDecorationLine: 'line-through',
  },
  actions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
  },
  noteContainer: {
    paddingHorizontal: Spacing.base,
    paddingBottom: Spacing.sm,
    paddingLeft: 56,
  },
  noteInput: {
    borderRadius: 8,
    borderWidth: 1,
    paddingHorizontal: 10,
    paddingVertical: 8,
    fontSize: Typography.size.sm,
    lineHeight: 18,
    minHeight: 44,
  },
  noteDisplay: {
    paddingHorizontal: Spacing.base,
    paddingBottom: Spacing.sm,
    paddingLeft: 56,
  },
  noteText: {
    fontSize: Typography.size.sm,
    fontStyle: 'italic',
    lineHeight: 18,
  },
});
