import React, { useState } from "react";
import {
  View,
  Text,
  ScrollView,
  Pressable,
  StyleSheet,
  Alert,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { router, useLocalSearchParams } from "expo-router";
import {
  Colors,
  Spacing,
  Typography,
  StageColors,
  Radius,
  Shadows,
  StatusColors,
  StageLabels,
} from "@/constants/theme";
import { useColorScheme } from "@/hooks/use-color-scheme";
import { useAppStore } from "@/store/app-store";
import { StageBadge } from "@/components/ui/stage-badge";
import Toast from "react-native-toast-message";
import { ProgressBar } from "@/components/ui/progress-bar";
import { computeEventProgress } from "@/types";

const SHOOT_LABELS = {
  interior: "Interior",
  exterior: "Exterior",
  mixed: "Mixto",
};
const LIGHT_LABELS = { day: "Día", night: "Noche", controlled: "Controlada" };

export default function EventDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const scheme = useColorScheme() ?? "light";
  const isDark = scheme === "dark";
  const colors = Colors[isDark ? "dark" : "light"];
  const { state, removeEvent } = useAppStore();
  const [menuOpen, setMenuOpen] = useState(false);

  const event = state.events.find((e) => e.id === id);

  if (!event) {
    return (
      <SafeAreaView
        style={[styles.safe, { backgroundColor: colors.background }]}
      >
        <View style={styles.notFound}>
          <Ionicons
            name="warning-outline"
            size={48}
            color={colors.textTertiary}
          />
          <Text style={[styles.notFoundText, { color: colors.textSecondary }]}>
            Evento no encontrado
          </Text>
          <Pressable onPress={() => router.back()} style={styles.backLink}>
            <Text style={{ color: colors.primary }}>Volver</Text>
          </Pressable>
        </View>
      </SafeAreaView>
    );
  }

  const progress = computeEventProgress(event);
  const stageColor = StageColors[event.stage];
  const template = state.templates.find((t) => t.id === event.templateId);

  const formattedDate = new Date(
    event.startDate + "T12:00:00",
  ).toLocaleDateString("es-MX", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  });

  function handleDelete() {
    const ev = event!;
    Alert.alert(
      "Eliminar evento",
      `¿Eliminar "${ev.name}"? También se eliminará el checklist asociado.`,
      [
        { text: "Cancelar", style: "cancel" },
        {
          text: "Eliminar",
          style: "destructive",
          onPress: () => {
            removeEvent(ev.id);
            Toast.show({ type: "success", text1: "Evento eliminado" });
            router.replace("/(tabs)" as never);
          },
        },
      ],
    );
  }

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: colors.background }]}>
      {/* Header */}
      <View style={[styles.header, { borderBottomColor: colors.border }]}>
        <Pressable
          onPress={() => router.back()}
          hitSlop={8}
          style={styles.headerBtn}
        >
          <Ionicons name="arrow-back" size={24} color={colors.text} />
        </Pressable>
        <Text
          style={[styles.headerTitle, { color: colors.text }]}
          numberOfLines={1}
        >
          Detalle del evento
        </Text>
        <View style={styles.headerActions}>
          <Pressable
            onPress={() => router.push(`/event/${event.id}/edit` as never)}
            hitSlop={8}
            style={styles.headerBtn}
          >
            <Ionicons name="create-outline" size={22} color={colors.text} />
          </Pressable>
          <Pressable
            onPress={handleDelete}
            hitSlop={8}
            style={styles.headerBtn}
          >
            <Ionicons name="trash-outline" size={22} color={colors.error} />
          </Pressable>
        </View>
      </View>

      <ScrollView
        contentContainerStyle={styles.scroll}
        showsVerticalScrollIndicator={false}
      >
        {/* Hero */}
        <View
          style={[
            styles.hero,
            {
              backgroundColor: isDark
                ? stageColor.subtleDark
                : stageColor.subtle,
              borderColor: `${stageColor.primary}30`,
            },
          ]}
        >
          <StageBadge stage={event.stage} size="md" />
          <Text style={[styles.eventName, { color: colors.text }]}>
            {event.name}
          </Text>

          <View style={styles.metaGrid}>
            <MetaItem
              icon="calendar-outline"
              label="Fecha"
              value={formattedDate}
              colors={colors}
            />
            {event.startTime && (
              <MetaItem
                icon="time-outline"
                label="Hora"
                value={event.startTime}
                colors={colors}
              />
            )}
            {event.location && (
              <MetaItem
                icon="location-outline"
                label="Locación"
                value={event.location}
                colors={colors}
              />
            )}
            <MetaItem
              icon="home-outline"
              label="Rodaje"
              value={SHOOT_LABELS[event.shootType]}
              colors={colors}
            />
            <MetaItem
              icon="sunny-outline"
              label="Luz"
              value={LIGHT_LABELS[event.lightCondition]}
              colors={colors}
            />
          </View>
        </View>

        {/* Progress card */}
        <View
          style={[
            styles.progressCard,
            {
              backgroundColor: colors.surface,
              borderColor: colors.border,
              ...Shadows.sm,
            },
          ]}
        >
          <View style={styles.progressHeader}>
            <Text style={[styles.cardTitle, { color: colors.text }]}>
              Estado del set
            </Text>
            <Text
              style={[styles.progressCount, { color: colors.textSecondary }]}
            >
              {progress.verified + progress.notApplicable}/{progress.total}{" "}
              completados
            </Text>
          </View>
          <ProgressBar
            value={progress.percentage}
            stage={event.stage}
            size="lg"
          />
          {progress.percentage === 100 && (
            <View
              style={[
                styles.readyBanner,
                { backgroundColor: StageColors.production.subtle },
              ]}
            >
              <Ionicons
                name="checkmark-circle"
                size={20}
                color={StageColors.production.primary}
              />
              <Text
                style={[
                  styles.readyText,
                  { color: StageColors.production.text },
                ]}
              >
                ¡Set listo para el rodaje!
              </Text>
            </View>
          )}
        </View>

        {/* Checklist CTA */}
        <Pressable
          onPress={() => router.push(`/event/${event.id}/checklist` as never)}
          style={({ pressed }) => [
            styles.checklistCta,
            { backgroundColor: stageColor.primary, ...Shadows.md },
            pressed && { opacity: 0.85, transform: [{ scale: 0.99 }] },
          ]}
        >
          <Ionicons name="checkbox-outline" size={22} color="#fff" />
          <Text style={styles.checklistCtaLabel}>Abrir checklist de set</Text>
          <Ionicons name="arrow-forward" size={18} color="#fff" />
        </Pressable>

        {/* Categories summary */}
        <View
          style={[
            styles.card,
            {
              backgroundColor: colors.surface,
              borderColor: colors.border,
              ...Shadows.sm,
            },
          ]}
        >
          <Text style={[styles.cardTitle, { color: colors.text }]}>
            Categorías del checklist
          </Text>
          {event.checklist.map((cat) => {
            const catVerified = cat.items.filter(
              (i) => i.status !== "pending",
            ).length;
            return (
              <View
                key={cat.id}
                style={[styles.catRow, { borderBottomColor: colors.border }]}
              >
                <View style={styles.catLeft}>
                  <Text style={[styles.catName, { color: colors.text }]}>
                    {cat.name}
                  </Text>
                  <Text
                    style={[styles.catCount, { color: colors.textTertiary }]}
                  >
                    {catVerified}/{cat.items.length}
                  </Text>
                </View>
                <View style={styles.catProgress}>
                  <View
                    style={[
                      styles.catTrack,
                      { backgroundColor: colors.border },
                    ]}
                  >
                    <View
                      style={[
                        styles.catFill,
                        {
                          width: `${cat.items.length === 0 ? 0 : (catVerified / cat.items.length) * 100}%`,
                          backgroundColor: stageColor.primary,
                        },
                      ]}
                    />
                  </View>
                </View>
              </View>
            );
          })}
        </View>

        {/* Template info */}
        {template && (
          <View
            style={[
              styles.card,
              { backgroundColor: colors.surface, borderColor: colors.border },
            ]}
          >
            <Text style={[styles.cardTitle, { color: colors.text }]}>
              Plantilla base
            </Text>
            <View style={styles.templateInfo}>
              <Ionicons
                name="layers-outline"
                size={18}
                color={colors.textSecondary}
              />
              <Text
                style={[styles.templateName, { color: colors.textSecondary }]}
              >
                {template.name}
              </Text>
            </View>
          </View>
        )}

        {/* Notes */}
        {event.notes && (
          <View
            style={[
              styles.card,
              { backgroundColor: colors.surface, borderColor: colors.border },
            ]}
          >
            <Text style={[styles.cardTitle, { color: colors.text }]}>
              Notas
            </Text>
            <Text style={[styles.notes, { color: colors.textSecondary }]}>
              {event.notes}
            </Text>
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

function MetaItem({
  icon,
  label,
  value,
  colors,
}: {
  icon: any;
  label: string;
  value: string;
  colors: any;
}) {
  return (
    <View style={styles.metaItem}>
      <Ionicons name={icon} size={14} color={colors.textSecondary} />
      <View>
        <Text style={[styles.metaLabel, { color: colors.textTertiary }]}>
          {label}
        </Text>
        <Text style={[styles.metaValue, { color: colors.text }]}>{value}</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  header: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: Spacing.base,
    paddingVertical: Spacing.sm,
    borderBottomWidth: StyleSheet.hairlineWidth,
    gap: Spacing.sm,
  },
  headerBtn: {
    width: 44,
    height: 44,
    alignItems: "center",
    justifyContent: "center",
  },
  headerTitle: {
    flex: 1,
    fontSize: Typography.size.md,
    fontWeight: Typography.weight.semibold,
  },
  headerActions: { flexDirection: "row", gap: 0 },
  scroll: {
    padding: Spacing.base,
    gap: Spacing.base,
    paddingBottom: Spacing["4xl"],
  },
  // Hero
  hero: {
    borderRadius: Radius.lg,
    borderWidth: 1,
    padding: Spacing.base,
    gap: Spacing.md,
  },
  eventName: {
    fontSize: Typography.size["3xl"],
    fontWeight: Typography.weight.bold,
    letterSpacing: -0.5,
    lineHeight: 34,
  },
  metaGrid: { gap: Spacing.sm },
  metaItem: { flexDirection: "row", alignItems: "flex-start", gap: Spacing.sm },
  metaLabel: { fontSize: 11, fontWeight: "500" },
  metaValue: { fontSize: Typography.size.sm, fontWeight: "500", marginTop: 1 },
  // Progress
  progressCard: {
    borderRadius: Radius.lg,
    borderWidth: 1,
    padding: Spacing.base,
    gap: Spacing.md,
  },
  progressHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  cardTitle: {
    fontSize: Typography.size.md,
    fontWeight: Typography.weight.semibold,
  },
  progressCount: { fontSize: Typography.size.sm },
  readyBanner: {
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.sm,
    padding: Spacing.sm,
    borderRadius: Radius.sm,
  },
  readyText: { fontSize: Typography.size.sm, fontWeight: "600" },
  // CTA
  checklistCta: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: Spacing.sm,
    height: 56,
    borderRadius: Radius.lg,
    minHeight: 44,
  },
  checklistCtaLabel: {
    color: "#fff",
    fontSize: Typography.size.md,
    fontWeight: Typography.weight.semibold,
    flex: 1,
    textAlign: "center",
  },
  // Card
  card: {
    borderRadius: Radius.lg,
    borderWidth: 1,
    padding: Spacing.base,
    gap: Spacing.md,
  },
  catRow: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: Spacing.sm,
    borderBottomWidth: StyleSheet.hairlineWidth,
    gap: Spacing.md,
  },
  catLeft: {
    flexDirection: "row",
    alignItems: "baseline",
    gap: 6,
    width: 140,
    flexShrink: 0,
  },
  catName: { fontSize: Typography.size.sm, fontWeight: "500", flex: 1 },
  catCount: { fontSize: 11 },
  catProgress: { flex: 1 },
  catTrack: { height: 4, borderRadius: 999, overflow: "hidden" },
  catFill: { height: 4, borderRadius: 999 },
  templateInfo: { flexDirection: "row", alignItems: "center", gap: Spacing.sm },
  templateName: { fontSize: Typography.size.base },
  notes: { fontSize: Typography.size.base, lineHeight: 22 },
  // Not found
  notFound: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    gap: Spacing.md,
  },
  notFoundText: { fontSize: Typography.size.md },
  backLink: { padding: Spacing.sm },
});
