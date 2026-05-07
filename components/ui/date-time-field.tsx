import React, { useState } from 'react';
import {
  View,
  Text,
  Pressable,
  Modal,
  StyleSheet,
  Platform,
} from 'react-native';
import RNDateTimePicker, {
  DateTimePickerEvent,
} from '@react-native-community/datetimepicker';
import { Ionicons } from '@expo/vector-icons';
import { Colors, Spacing, Typography, Radius } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';

// ─── helpers ─────────────────────────────────────────────────────────────────

function parseDate(dateStr: string): Date {
  const d = new Date(dateStr + 'T00:00:00');
  return isNaN(d.getTime()) ? new Date() : d;
}

function formatDate(dateStr: string): string {
  const d = parseDate(dateStr);
  return d.toLocaleDateString('es-CO', {
    weekday: 'short',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });
}

function formatTime(timeStr: string): string {
  if (!timeStr) return '';
  const [h, m] = timeStr.split(':').map(Number);
  const d = new Date();
  d.setHours(h, m, 0, 0);
  return d.toLocaleTimeString('es-CO', { hour: '2-digit', minute: '2-digit' });
}

function toDateString(d: Date): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

function toTimeString(d: Date): string {
  const h = String(d.getHours()).padStart(2, '0');
  const m = String(d.getMinutes()).padStart(2, '0');
  return `${h}:${m}`;
}

// ─── DateField ───────────────────────────────────────────────────────────────

interface DateFieldProps {
  value: string; // YYYY-MM-DD
  onChange: (value: string) => void;
}

export function DateField({ value, onChange }: DateFieldProps) {
  const scheme = useColorScheme() ?? 'light';
  const isDark = scheme === 'dark';
  const colors = Colors[isDark ? 'dark' : 'light'];
  const [show, setShow] = useState(false);

  const currentDate = parseDate(value);

  function handleChange(_event: DateTimePickerEvent, selected?: Date) {
    if (Platform.OS === 'android') setShow(false);
    if (selected) onChange(toDateString(selected));
  }

  return (
    <>
      <Pressable
        onPress={() => setShow(true)}
        style={({ pressed }) => [
          styles.trigger,
          {
            backgroundColor: colors.surface,
            borderColor: colors.border,
          },
          pressed && { opacity: 0.75 },
        ]}
      >
        <Ionicons name="calendar-outline" size={18} color={colors.primary} />
        <Text style={[styles.triggerText, { color: colors.text }]}>
          {formatDate(value)}
        </Text>
        <Ionicons name="chevron-down" size={16} color={colors.textTertiary} />
      </Pressable>

      {/* Android: inline dialog */}
      {Platform.OS === 'android' && show && (
        <RNDateTimePicker
          value={currentDate}
          mode="date"
          display="default"
          onChange={handleChange}
          locale="es-CO"
        />
      )}

      {/* iOS: bottom-sheet modal */}
      {Platform.OS === 'ios' && (
        <Modal
          visible={show}
          transparent
          animationType="slide"
          onRequestClose={() => setShow(false)}
        >
          <Pressable style={styles.overlay} onPress={() => setShow(false)} />
          <View
            style={[
              styles.sheet,
              { backgroundColor: colors.surface },
            ]}
          >
            <View style={[styles.sheetHandle, { backgroundColor: colors.border }]} />
            <View style={styles.sheetHeader}>
              <Text style={[styles.sheetTitle, { color: colors.text }]}>
                Seleccionar fecha
              </Text>
              <Pressable
                onPress={() => setShow(false)}
                style={({ pressed }) => [
                  styles.doneBtn,
                  { backgroundColor: colors.primary },
                  pressed && { opacity: 0.8 },
                ]}
              >
                <Text style={styles.doneBtnLabel}>Listo</Text>
              </Pressable>
            </View>
            <RNDateTimePicker
              value={currentDate}
              mode="date"
              display="spinner"
              onChange={handleChange}
              locale="es-CO"
              style={styles.picker}
            />
          </View>
        </Modal>
      )}

      {/* Web fallback */}
      {Platform.OS === 'web' && show && (
        <RNDateTimePicker
          value={currentDate}
          mode="date"
          display="default"
          onChange={handleChange}
        />
      )}
    </>
  );
}

// ─── TimeField ────────────────────────────────────────────────────────────────

interface TimeFieldProps {
  value: string; // HH:MM or ""
  onChange: (value: string) => void;
  placeholder?: string;
}

export function TimeField({ value, onChange, placeholder = 'Sin hora' }: TimeFieldProps) {
  const scheme = useColorScheme() ?? 'light';
  const isDark = scheme === 'dark';
  const colors = Colors[isDark ? 'dark' : 'light'];
  const [show, setShow] = useState(false);

  const timeDate = (() => {
    if (!value) {
      const d = new Date();
      d.setHours(9, 0, 0, 0);
      return d;
    }
    const [h, m] = value.split(':').map(Number);
    const d = new Date();
    d.setHours(h, m, 0, 0);
    return d;
  })();

  function handleChange(_event: DateTimePickerEvent, selected?: Date) {
    if (Platform.OS === 'android') setShow(false);
    if (selected) onChange(toTimeString(selected));
  }

  return (
    <>
      <Pressable
        onPress={() => setShow(true)}
        style={({ pressed }) => [
          styles.trigger,
          {
            backgroundColor: colors.surface,
            borderColor: colors.border,
          },
          pressed && { opacity: 0.75 },
        ]}
      >
        <Ionicons name="time-outline" size={18} color={colors.primary} />
        <Text
          style={[
            styles.triggerText,
            { color: value ? colors.text : colors.textTertiary },
          ]}
        >
          {value ? formatTime(value) : placeholder}
        </Text>
        {value ? (
          <Pressable
            onPress={(e) => {
              e.stopPropagation();
              onChange('');
            }}
            hitSlop={8}
          >
            <Ionicons name="close-circle" size={16} color={colors.textTertiary} />
          </Pressable>
        ) : (
          <Ionicons name="chevron-down" size={16} color={colors.textTertiary} />
        )}
      </Pressable>

      {Platform.OS === 'android' && show && (
        <RNDateTimePicker
          value={timeDate}
          mode="time"
          display="default"
          onChange={handleChange}
          is24Hour
        />
      )}

      {Platform.OS === 'ios' && (
        <Modal
          visible={show}
          transparent
          animationType="slide"
          onRequestClose={() => setShow(false)}
        >
          <Pressable style={styles.overlay} onPress={() => setShow(false)} />
          <View style={[styles.sheet, { backgroundColor: colors.surface }]}>
            <View style={[styles.sheetHandle, { backgroundColor: colors.border }]} />
            <View style={styles.sheetHeader}>
              <Text style={[styles.sheetTitle, { color: colors.text }]}>
                Seleccionar hora
              </Text>
              <Pressable
                onPress={() => setShow(false)}
                style={({ pressed }) => [
                  styles.doneBtn,
                  { backgroundColor: colors.primary },
                  pressed && { opacity: 0.8 },
                ]}
              >
                <Text style={styles.doneBtnLabel}>Listo</Text>
              </Pressable>
            </View>
            <RNDateTimePicker
              value={timeDate}
              mode="time"
              display="spinner"
              onChange={handleChange}
              is24Hour
              style={styles.picker}
            />
          </View>
        </Modal>
      )}

      {Platform.OS === 'web' && show && (
        <RNDateTimePicker
          value={timeDate}
          mode="time"
          display="default"
          onChange={handleChange}
          is24Hour
        />
      )}
    </>
  );
}

// ─── Styles ──────────────────────────────────────────────────────────────────

const styles = StyleSheet.create({
  trigger: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    paddingHorizontal: Spacing.base,
    paddingVertical: Spacing.md,
    borderWidth: 1,
    borderRadius: Radius.md,
    minHeight: 48,
  },
  triggerText: {
    flex: 1,
    fontSize: Typography.size.base,
  },
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.4)',
  },
  sheet: {
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    paddingBottom: Spacing['4xl'],
    paddingHorizontal: Spacing.base,
  },
  sheetHandle: {
    alignSelf: 'center',
    width: 40,
    height: 4,
    borderRadius: 2,
    marginTop: Spacing.sm,
    marginBottom: Spacing.base,
  },
  sheetHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: Spacing.sm,
  },
  sheetTitle: {
    fontSize: Typography.size.md,
    fontWeight: '600',
  },
  doneBtn: {
    paddingHorizontal: Spacing.base,
    paddingVertical: Spacing.sm,
    borderRadius: Radius.md,
  },
  doneBtnLabel: {
    color: '#fff',
    fontWeight: '600',
    fontSize: Typography.size.sm,
  },
  picker: {
    width: '100%',
  },
});
