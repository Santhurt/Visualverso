import React, { useState, useMemo } from "react";
import {
  View,
  Text,
  ScrollView,
  Pressable,
  StyleSheet,
  FlatList,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import {
  Colors,
  AppColors,
  Spacing,
  Typography,
  StageColors,
  Radius,
  Shadows,
} from "@/constants/theme";
import { useColorScheme } from "@/hooks/use-color-scheme";
import { useAppStore } from "@/store/app-store";
import { EventCard } from "@/components/ui/event-card";
import { EmptyState } from "@/components/ui/empty-state";
import { computeEventProgress, ProductionEvent } from "@/types";

type CalendarView = "month" | "week";

const MONTH_NAMES = [
  "Enero",
  "Febrero",
  "Marzo",
  "Abril",
  "Mayo",
  "Junio",
  "Julio",
  "Agosto",
  "Septiembre",
  "Octubre",
  "Noviembre",
  "Diciembre",
];

const DAY_NAMES_SHORT = ["D", "L", "M", "M", "J", "V", "S"];
const DAY_NAMES_WEEK = ["Dom", "Lun", "Mar", "Mié", "Jue", "Vie", "Sáb"];

function toDateString(d: Date) {
  return d.toISOString().split("T")[0];
}

function getDaysInMonth(year: number, month: number) {
  return new Date(year, month + 1, 0).getDate();
}

function getFirstDayOfMonth(year: number, month: number) {
  return new Date(year, month, 1).getDay();
}

export default function CalendarScreen() {
  const scheme = useColorScheme() ?? "light";
  const isDark = scheme === "dark";
  const colors = Colors[isDark ? "dark" : "light"];
  const { state } = useAppStore();

  const today = new Date();
  const [view, setView] = useState<CalendarView>("month");
  const [currentYear, setCurrentYear] = useState(today.getFullYear());
  const [currentMonth, setCurrentMonth] = useState(today.getMonth());
  const [selectedDate, setSelectedDate] = useState(toDateString(today));

  // Build a map of date → events for fast lookup
  const eventsByDate = useMemo(() => {
    const map: Record<string, ProductionEvent[]> = {};
    for (const ev of state.events) {
      if (!map[ev.startDate]) map[ev.startDate] = [];
      map[ev.startDate].push(ev);
    }
    return map;
  }, [state.events]);

  const selectedEvents = eventsByDate[selectedDate] ?? [];

  // Navigation helpers
  function prevMonth() {
    if (currentMonth === 0) {
      setCurrentMonth(11);
      setCurrentYear((y) => y - 1);
    } else setCurrentMonth((m) => m - 1);
  }
  function nextMonth() {
    if (currentMonth === 11) {
      setCurrentMonth(0);
      setCurrentYear((y) => y + 1);
    } else setCurrentMonth((m) => m + 1);
  }

  // Week navigation
  const [weekOffset, setWeekOffset] = useState(0);
  const weekStart = useMemo(() => {
    const d = new Date(today);
    d.setDate(d.getDate() - d.getDay() + weekOffset * 7);
    return d;
  }, [weekOffset]);

  const weekDays = useMemo(() => {
    return Array.from({ length: 7 }, (_, i) => {
      const d = new Date(weekStart);
      d.setDate(d.getDate() + i);
      return d;
    });
  }, [weekStart]);

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: colors.background }]}>
      {/* Header */}
      <View style={[styles.topBar, { backgroundColor: colors.background }]}>
        <Text style={[styles.screenTitle, { color: colors.text }]}>
          Calendario
        </Text>
        <View style={styles.headerActions}>
          {/* View toggle */}
          <View
            style={[
              styles.viewToggle,
              { backgroundColor: isDark ? colors.border : "#EBEBF0" },
            ]}
          >
            <Pressable
              onPress={() => setView("month")}
              style={[
                styles.toggleBtn,
                view === "month" && {
                  backgroundColor: colors.surface,
                  ...Shadows.sm,
                },
              ]}
            >
              <Ionicons
                name="grid-outline"
                size={16}
                color={view === "month" ? colors.primary : colors.textSecondary}
              />
            </Pressable>
            <Pressable
              onPress={() => setView("week")}
              style={[
                styles.toggleBtn,
                view === "week" && {
                  backgroundColor: colors.surface,
                  ...Shadows.sm,
                },
              ]}
            >
              <Ionicons
                name="reorder-four-outline"
                size={16}
                color={view === "week" ? colors.primary : colors.textSecondary}
              />
            </Pressable>
          </View>
          {/* Add */}
          <Pressable
            onPress={() => router.push("/event/new" as never)}
            style={({ pressed }) => [
              styles.addBtn,
              { backgroundColor: StageColors.preproduction.primary },
              pressed && { opacity: 0.8 },
            ]}
          >
            <Ionicons name="add" size={22} color="#fff" />
          </Pressable>
        </View>
      </View>

      <ScrollView showsVerticalScrollIndicator={false}>
        {/* Month view */}
        {view === "month" && (
          <MonthCalendar
            year={currentYear}
            month={currentMonth}
            selectedDate={selectedDate}
            eventsByDate={eventsByDate}
            isDark={isDark}
            colors={colors}
            onPrevMonth={prevMonth}
            onNextMonth={nextMonth}
            onSelectDate={setSelectedDate}
          />
        )}

        {/* Week view */}
        {view === "week" && (
          <WeekCalendar
            weekDays={weekDays}
            selectedDate={selectedDate}
            eventsByDate={eventsByDate}
            isDark={isDark}
            colors={colors}
            onPrevWeek={() => setWeekOffset((w) => w - 1)}
            onNextWeek={() => setWeekOffset((w) => w + 1)}
            onSelectDate={setSelectedDate}
            today={toDateString(today)}
          />
        )}

        {/* Events for selected date */}
        <View style={styles.eventsSection}>
          <View style={styles.selectedDateLabel}>
            <Text style={[styles.selectedDateText, { color: colors.text }]}>
              {new Date(selectedDate + "T12:00:00").toLocaleDateString(
                "es-MX",
                {
                  weekday: "long",
                  day: "numeric",
                  month: "long",
                },
              )}
            </Text>
          </View>

          {selectedEvents.length === 0 ? (
            <EmptyState
              icon="calendar-outline"
              title="Sin eventos"
              description="No hay eventos para este día."
              action={
                <Pressable
                  onPress={() => router.push("/event/new" as never)}
                  style={({ pressed }) => [
                    styles.emptyAction,
                    { backgroundColor: StageColors.preproduction.primary },
                    pressed && { opacity: 0.85 },
                  ]}
                >
                  <Ionicons name="add" size={16} color="#fff" />
                  <Text style={styles.emptyActionLabel}>Crear evento</Text>
                </Pressable>
              }
            />
          ) : (
            <View style={styles.eventsList}>
              {selectedEvents.map((ev) => (
                <EventCard key={ev.id} event={ev} />
              ))}
            </View>
          )}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

// ─── Month Calendar ────────────────────────────────────────────────────────────

function MonthCalendar({
  year,
  month,
  selectedDate,
  eventsByDate,
  isDark,
  colors,
  onPrevMonth,
  onNextMonth,
  onSelectDate,
}: {
  year: number;
  month: number;
  selectedDate: string;
  eventsByDate: Record<string, ProductionEvent[]>;
  isDark: boolean;
  colors: AppColors;
  onPrevMonth: () => void;
  onNextMonth: () => void;
  onSelectDate: (d: string) => void;
}) {
  const today = toDateString(new Date());
  const daysInMonth = getDaysInMonth(year, month);
  const firstDay = getFirstDayOfMonth(year, month);
  const cells: (number | null)[] = [
    ...Array(firstDay).fill(null),
    ...Array.from({ length: daysInMonth }, (_, i) => i + 1),
  ];
  // Pad to complete weeks
  while (cells.length % 7 !== 0) cells.push(null);

  return (
    <View
      style={[
        styles.monthContainer,
        { backgroundColor: colors.surface, borderColor: colors.border },
      ]}
    >
      {/* Nav */}
      <View style={styles.monthNav}>
        <Pressable onPress={onPrevMonth} hitSlop={12} style={styles.navBtn}>
          <Ionicons name="chevron-back" size={20} color={colors.text} />
        </Pressable>
        <Text style={[styles.monthTitle, { color: colors.text }]}>
          {MONTH_NAMES[month]} {year}
        </Text>
        <Pressable onPress={onNextMonth} hitSlop={12} style={styles.navBtn}>
          <Ionicons name="chevron-forward" size={20} color={colors.text} />
        </Pressable>
      </View>

      {/* Day headers */}
      <View style={styles.dayHeaders}>
        {DAY_NAMES_SHORT.map((d, i) => (
          <View key={i} style={styles.dayHeaderCell}>
            <Text
              style={[styles.dayHeaderText, { color: colors.textTertiary }]}
            >
              {d}
            </Text>
          </View>
        ))}
      </View>

      {/* Days grid */}
      <View style={styles.daysGrid}>
        {cells.map((day, i) => {
          if (!day) return <View key={`empty-${i}`} style={styles.dayCell} />;
          const dateStr = `${year}-${String(month + 1).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
          const isToday = dateStr === today;
          const isSelected = dateStr === selectedDate;
          const dayEvents = eventsByDate[dateStr] ?? [];
          const hasEvents = dayEvents.length > 0;

          // Get dominant stage color for dot
          const stageColor = hasEvents
            ? StageColors[dayEvents[0].stage].primary
            : null;

          return (
            <Pressable
              key={dateStr}
              onPress={() => onSelectDate(dateStr)}
              style={[
                styles.dayCell,
                isSelected && { backgroundColor: colors.primary },
                isToday &&
                  !isSelected && {
                    borderWidth: 1.5,
                    borderColor: colors.primary,
                    borderRadius: 999,
                  },
              ]}
            >
              <Text
                style={[
                  styles.dayText,
                  { color: isSelected ? "#fff" : colors.text },
                  isToday &&
                    !isSelected && { color: colors.primary, fontWeight: "700" },
                ]}
              >
                {day}
              </Text>
              {hasEvents && (
                <View
                  style={[
                    styles.dayDot,
                    {
                      backgroundColor: isSelected
                        ? "rgba(255,255,255,0.8)"
                        : stageColor!,
                    },
                  ]}
                />
              )}
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

// ─── Week Calendar ─────────────────────────────────────────────────────────────

function WeekCalendar({
  weekDays,
  selectedDate,
  eventsByDate,
  isDark,
  colors,
  onPrevWeek,
  onNextWeek,
  onSelectDate,
  today,
}: {
  weekDays: Date[];
  selectedDate: string;
  eventsByDate: Record<string, ProductionEvent[]>;
  isDark: boolean;
  colors: AppColors;
  onPrevWeek: () => void;
  onNextWeek: () => void;
  onSelectDate: (d: string) => void;
  today: string;
}) {
  const weekLabel = useMemo(() => {
    const start = weekDays[0].toLocaleDateString("es-MX", {
      day: "numeric",
      month: "short",
    });
    const end = weekDays[6].toLocaleDateString("es-MX", {
      day: "numeric",
      month: "short",
    });
    return `${start} – ${end}`;
  }, [weekDays]);

  return (
    <View
      style={[
        styles.weekContainer,
        { backgroundColor: colors.surface, borderColor: colors.border },
      ]}
    >
      {/* Nav */}
      <View style={styles.monthNav}>
        <Pressable onPress={onPrevWeek} hitSlop={12} style={styles.navBtn}>
          <Ionicons name="chevron-back" size={20} color={colors.text} />
        </Pressable>
        <Text style={[styles.monthTitle, { color: colors.text }]}>
          {weekLabel}
        </Text>
        <Pressable onPress={onNextWeek} hitSlop={12} style={styles.navBtn}>
          <Ionicons name="chevron-forward" size={20} color={colors.text} />
        </Pressable>
      </View>

      {/* Days row */}
      <View style={styles.weekRow}>
        {weekDays.map((d, i) => {
          const dateStr = toDateString(d);
          const isToday = dateStr === today;
          const isSelected = dateStr === selectedDate;
          const dayEvents = eventsByDate[dateStr] ?? [];
          const hasEvents = dayEvents.length > 0;

          return (
            <Pressable
              key={dateStr}
              onPress={() => onSelectDate(dateStr)}
              style={[styles.weekDayCol]}
            >
              <Text
                style={[styles.weekDayName, { color: colors.textTertiary }]}
              >
                {DAY_NAMES_WEEK[i]}
              </Text>
              <View
                style={[
                  styles.weekDayNum,
                  isSelected && { backgroundColor: colors.primary },
                  isToday &&
                    !isSelected && {
                      borderWidth: 1.5,
                      borderColor: colors.primary,
                    },
                ]}
              >
                <Text
                  style={[
                    styles.weekDayNumText,
                    { color: isSelected ? "#fff" : colors.text },
                    isToday &&
                      !isSelected && {
                        color: colors.primary,
                        fontWeight: "700",
                      },
                  ]}
                >
                  {d.getDate()}
                </Text>
              </View>
              {/* Event dots */}
              <View style={styles.weekDots}>
                {dayEvents.slice(0, 3).map((ev, j) => (
                  <View
                    key={j}
                    style={[
                      styles.weekDot,
                      { backgroundColor: StageColors[ev.stage].primary },
                    ]}
                  />
                ))}
              </View>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  topBar: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: Spacing.base,
    paddingTop: Spacing.lg,
    paddingBottom: Spacing.md,
  },
  screenTitle: {
    fontSize: Typography.size["3xl"],
    fontWeight: Typography.weight.bold,
    letterSpacing: -0.5,
  },
  headerActions: {
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.sm,
  },
  viewToggle: { flexDirection: "row", borderRadius: 8, padding: 2 },
  toggleBtn: {
    padding: 6,
    borderRadius: 6,
    minWidth: 44,
    minHeight: 44,
    alignItems: "center",
    justifyContent: "center",
  },
  addBtn: {
    width: 44,
    height: 44,
    borderRadius: 999,
    alignItems: "center",
    justifyContent: "center",
  },
  // Month
  monthContainer: {
    marginHorizontal: Spacing.base,
    borderRadius: Radius.lg,
    borderWidth: 1,
    padding: Spacing.base,
    marginBottom: Spacing.base,
  },
  monthNav: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: Spacing.base,
  },
  navBtn: {
    width: 44,
    height: 44,
    alignItems: "center",
    justifyContent: "center",
  },
  monthTitle: {
    fontSize: Typography.size.md,
    fontWeight: Typography.weight.semibold,
  },
  dayHeaders: { flexDirection: "row" },
  dayHeaderCell: { flex: 1, alignItems: "center", paddingVertical: 4 },
  dayHeaderText: { fontSize: 12, fontWeight: "600" },
  daysGrid: { flexDirection: "row", flexWrap: "wrap" },
  dayCell: {
    width: `${100 / 7}%`,
    aspectRatio: 1,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 999,
    overflow: "hidden",
  },
  dayText: { fontSize: 14 },
  dayDot: { width: 4, height: 4, borderRadius: 2, marginTop: 1 },
  // Week
  weekContainer: {
    marginHorizontal: Spacing.base,
    borderRadius: Radius.lg,
    borderWidth: 1,
    padding: Spacing.base,
    marginBottom: Spacing.base,
  },
  weekRow: { flexDirection: "row" },
  weekDayCol: { flex: 1, alignItems: "center", gap: 4, minHeight: 44 },
  weekDayName: { fontSize: 11, fontWeight: "500" },
  weekDayNum: {
    width: 32,
    height: 32,
    borderRadius: 999,
    alignItems: "center",
    justifyContent: "center",
  },
  weekDayNumText: { fontSize: 14 },
  weekDots: { flexDirection: "row", gap: 2, height: 6 },
  weekDot: { width: 4, height: 4, borderRadius: 2 },
  // Events section
  eventsSection: {
    paddingHorizontal: Spacing.base,
    paddingBottom: Spacing["4xl"],
  },
  selectedDateLabel: { paddingVertical: Spacing.md },
  selectedDateText: {
    fontSize: Typography.size.lg,
    fontWeight: Typography.weight.semibold,
    textTransform: "capitalize",
  },
  eventsList: { gap: 0 },
  emptyAction: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: Spacing.base,
    paddingVertical: Spacing.sm,
    borderRadius: Radius.md,
    minHeight: 44,
  },
  emptyActionLabel: {
    color: "#fff",
    fontWeight: "600",
    fontSize: Typography.size.base,
  },
});
