import React, { useMemo } from "react";
import {
  View,
  Text,
  ScrollView,
  Pressable,
  StyleSheet,
  Platform,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { router, Redirect } from "expo-router";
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
import { StageBadge } from "@/components/ui/stage-badge";
import { computeEventProgress, ProductionEvent } from "@/types";

function getTodayString() {
  return new Date().toISOString().split("T")[0];
}

function getDatePlusDays(days: number) {
  const d = new Date();
  d.setDate(d.getDate() + days);
  return d.toISOString().split("T")[0];
}

export default function HomeScreen() {
  const scheme = useColorScheme() ?? "light";
  const isDark = scheme === "dark";
  const colors = Colors[isDark ? "dark" : "light"];
  const { state } = useAppStore();

  // Redirect to onboarding if not completed — using Redirect (not router) to avoid
  // navigating before the Root Layout finishes mounting.
  if (!state.hasCompletedOnboarding) {
    return <Redirect href="/onboarding" />;
  }

  const today = getTodayString();
  const in7Days = getDatePlusDays(7);

  const { todayEvents, upcomingEvents } = useMemo(() => {
    const todayEvts: ProductionEvent[] = [];
    const upcomingEvts: ProductionEvent[] = [];
    for (const ev of state.events) {
      if (ev.startDate === today) todayEvts.push(ev);
      else if (ev.startDate > today && ev.startDate <= in7Days)
        upcomingEvts.push(ev);
    }
    todayEvts.sort((a, b) =>
      (a.startTime ?? "").localeCompare(b.startTime ?? ""),
    );
    upcomingEvts.sort((a, b) => a.startDate.localeCompare(b.startDate));
    return { todayEvents: todayEvts, upcomingEvents: upcomingEvts };
  }, [state.events, today, in7Days]);

  const nextEvent = todayEvents[0] ?? upcomingEvents[0] ?? null;
  const hasAnyEvents = todayEvents.length > 0 || upcomingEvents.length > 0;

  const greeting = useMemo(() => {
    const hour = new Date().getHours();
    if (hour < 12) return "Buenos días";
    if (hour < 19) return "Buenas tardes";
    return "Buenas noches";
  }, []);

  const todayLabel = new Date().toLocaleDateString("es-MX", {
    weekday: "long",
    day: "numeric",
    month: "long",
  });

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: colors.background }]}>
      <ScrollView
        contentContainerStyle={styles.scroll}
        showsVerticalScrollIndicator={false}
      >
        {/* Header */}
        <View style={styles.header}>
          <View>
            <Text style={[styles.greeting, { color: colors.textSecondary }]}>
              {greeting},
            </Text>
            <Text style={[styles.directorName, { color: colors.text }]}>
              {state.directorName || "Director"}
            </Text>
            <Text style={[styles.date, { color: colors.textTertiary }]}>
              {todayLabel}
            </Text>
          </View>
          <Pressable
            onPress={() => router.push("/event/new" as never)}
            style={({ pressed }) => [
              styles.addButton,
              { backgroundColor: StageColors.preproduction.primary },
              pressed && { opacity: 0.8, transform: [{ scale: 0.95 }] },
            ]}
          >
            <Ionicons name="add" size={24} color="#fff" />
          </Pressable>
        </View>

        {/* Next event hero */}
        {nextEvent && (
          <NextEventHero
            event={nextEvent}
            isDark={isDark}
            colors={colors}
            today={today}
          />
        )}

        {/* Today's events */}
        {todayEvents.length > 0 && (
          <View style={styles.section}>
            <View style={styles.sectionHeader}>
              <Text style={[styles.sectionTitle, { color: colors.text }]}>
                Hoy
              </Text>
              <View
                style={[
                  styles.countBadge,
                  { backgroundColor: StageColors.production.subtle },
                ]}
              >
                <Text
                  style={[
                    styles.countText,
                    { color: StageColors.production.text },
                  ]}
                >
                  {todayEvents.length}
                </Text>
              </View>
            </View>
            {todayEvents.map((ev) => (
              <EventCard key={ev.id} event={ev} />
            ))}
          </View>
        )}

        {/* Upcoming */}
        {upcomingEvents.length > 0 && (
          <View style={styles.section}>
            <View style={styles.sectionHeader}>
              <Text style={[styles.sectionTitle, { color: colors.text }]}>
                Próximos 7 días
              </Text>
            </View>
            {upcomingEvents.map((ev) => (
              <EventCard key={ev.id} event={ev} />
            ))}
          </View>
        )}

        {/* Empty state */}
        {!hasAnyEvents && (
          <View style={styles.emptySection}>
            <EmptyState
              icon="calendar-outline"
              title="Sin eventos próximos"
              description="Crea tu primer evento y asigna una plantilla de equipamiento."
              action={
                <Pressable
                  onPress={() => router.push("/event/new" as never)}
                  style={({ pressed }) => [
                    styles.emptyAction,
                    { backgroundColor: StageColors.preproduction.primary },
                    pressed && { opacity: 0.85 },
                  ]}
                >
                  <Ionicons name="add" size={18} color="#fff" />
                  <Text style={styles.emptyActionLabel}>Crear evento</Text>
                </Pressable>
              }
            />
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

function NextEventHero({
  event,
  isDark,
  colors,
  today,
}: {
  event: ProductionEvent;
  isDark: boolean;
  colors: AppColors;
  today: string;
}) {
  const progress = computeEventProgress(event);
  const stageColor = StageColors[event.stage];
  const isToday = event.startDate === today;
  const date = new Date(event.startDate + "T12:00:00").toLocaleDateString(
    "es-MX",
    {
      weekday: "short",
      day: "numeric",
      month: "short",
    },
  );

  return (
    <Pressable
      onPress={() => router.push(`/event/${event.id}/checklist` as never)}
      style={({ pressed }) => [
        styles.heroCard,
        {
          backgroundColor: isDark ? stageColor.subtleDark : stageColor.subtle,
          borderColor: `${stageColor.primary}40`,
          ...Shadows.md,
        },
        pressed && { opacity: 0.9, transform: [{ scale: 0.99 }] },
      ]}
    >
      <View style={styles.heroHeader}>
        <View style={styles.heroMetaRow}>
          {isToday && (
            <View
              style={[
                styles.todayPill,
                { backgroundColor: stageColor.primary },
              ]}
            >
              <Text style={styles.todayPillText}>HOY</Text>
            </View>
          )}
          <StageBadge stage={event.stage} size="sm" />
        </View>
        <Ionicons
          name="arrow-forward-circle"
          size={24}
          color={stageColor.primary}
        />
      </View>

      <Text style={[styles.heroName, { color: colors.text }]} numberOfLines={2}>
        {event.name}
      </Text>

      <View style={styles.heroDetails}>
        <View style={styles.metaItem}>
          <Ionicons
            name="calendar-outline"
            size={13}
            color={isDark ? stageColor.textDark : stageColor.text}
          />
          <Text
            style={[
              styles.metaText,
              { color: isDark ? stageColor.textDark : stageColor.text },
            ]}
          >
            {date}
          </Text>
        </View>
        {event.location && (
          <View style={styles.metaItem}>
            <Ionicons
              name="location-outline"
              size={13}
              color={isDark ? stageColor.textDark : stageColor.text}
            />
            <Text
              style={[
                styles.metaText,
                { color: isDark ? stageColor.textDark : stageColor.text },
              ]}
              numberOfLines={1}
            >
              {event.location}
            </Text>
          </View>
        )}
      </View>

      <View style={styles.heroProgressRow}>
        <View
          style={[
            styles.progressTrack,
            { backgroundColor: `${stageColor.primary}30` },
          ]}
        >
          <View
            style={[
              styles.progressFill,
              {
                width: `${progress.percentage}%`,
                backgroundColor: stageColor.primary,
              },
            ]}
          />
        </View>
        <Text
          style={[
            styles.heroProgressLabel,
            { color: isDark ? stageColor.textDark : stageColor.text },
          ]}
        >
          {progress.percentage === 100 ? "✓ Listo" : `${progress.percentage}%`}
        </Text>
      </View>

      <Text
        style={[
          styles.heroHint,
          { color: isDark ? stageColor.textDark : stageColor.text },
        ]}
      >
        Toca para abrir el checklist →
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  scroll: {
    paddingHorizontal: Spacing.base,
    paddingTop: Spacing.lg,
    paddingBottom: Spacing["4xl"],
    gap: Spacing["2xl"],
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
  },
  greeting: { fontSize: Typography.size.base },
  directorName: {
    fontSize: Typography.size["3xl"],
    fontWeight: Typography.weight.bold,
    letterSpacing: -0.5,
    lineHeight: 34,
  },
  date: {
    fontSize: Typography.size.sm,
    marginTop: 2,
    textTransform: "capitalize",
  },
  addButton: {
    width: 48,
    height: 48,
    borderRadius: 999,
    alignItems: "center",
    justifyContent: "center",
  },
  section: { gap: 0 },
  sectionHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.sm,
    marginBottom: Spacing.md,
  },
  sectionTitle: {
    fontSize: Typography.size.lg,
    fontWeight: Typography.weight.semibold,
  },
  countBadge: { paddingHorizontal: 8, paddingVertical: 2, borderRadius: 999 },
  countText: { fontSize: 12, fontWeight: "700" },
  emptySection: { marginTop: Spacing["2xl"] },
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
  // Hero
  heroCard: {
    borderRadius: Radius.lg,
    borderWidth: 1,
    padding: Spacing.base,
    gap: Spacing.sm,
  },
  heroHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  heroMetaRow: { flexDirection: "row", gap: Spacing.sm, alignItems: "center" },
  todayPill: { paddingHorizontal: 8, paddingVertical: 3, borderRadius: 999 },
  todayPillText: {
    color: "#fff",
    fontSize: 10,
    fontWeight: "700",
    letterSpacing: 1,
  },
  heroName: {
    fontSize: Typography.size["2xl"],
    fontWeight: Typography.weight.bold,
    letterSpacing: -0.3,
    lineHeight: 30,
  },
  heroDetails: { flexDirection: "row", flexWrap: "wrap", gap: Spacing.md },
  metaItem: { flexDirection: "row", alignItems: "center", gap: 4 },
  metaText: { fontSize: Typography.size.sm, fontWeight: "500" },
  heroProgressRow: { flexDirection: "row", alignItems: "center", gap: 8 },
  progressTrack: { flex: 1, height: 8, borderRadius: 999, overflow: "hidden" },
  progressFill: { height: 8, borderRadius: 999 },
  heroProgressLabel: { fontSize: Typography.size.sm, fontWeight: "600" },
  heroHint: { fontSize: Typography.size.xs, opacity: 0.75 },
});
