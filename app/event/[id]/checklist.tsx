import React, { useState } from "react";
import {
  View,
  Text,
  ScrollView,
  Pressable,
  StyleSheet,
  Alert,
  ActivityIndicator,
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
} from "@/constants/theme";
import { useColorScheme } from "@/hooks/use-color-scheme";
import { useAppStore } from "@/store/app-store";
import { ChecklistItemRow } from "@/components/ui/checklist-item-row";
import { ProgressBar } from "@/components/ui/progress-bar";
import { computeEventProgress, ChecklistItem } from "@/types";
import { exportChecklistToPdf } from "@/lib/export-pdf";

export default function ChecklistScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const scheme = useColorScheme() ?? "light";
  const isDark = scheme === "dark";
  const colors = Colors[isDark ? "dark" : "light"];
  const { state, updateChecklistItem, updateEvent } = useAppStore();
  const [collapsedCats, setCollapsedCats] = useState<Set<string>>(new Set());
  const [exporting, setExporting] = useState(false);

  const event = state.events.find((e) => e.id === id);

  if (!event) {
    return (
      <SafeAreaView
        style={[styles.safe, { backgroundColor: colors.background }]}
      >
        <View style={styles.centered}>
          <Text style={{ color: colors.textSecondary }}>
            Evento no encontrado
          </Text>
        </View>
      </SafeAreaView>
    );
  }

  const progress = computeEventProgress(event);
  const stageColor = StageColors[event.stage];
  const formattedDate = new Date(
    event.startDate + "T12:00:00",
  ).toLocaleDateString("es-MX", {
    day: "numeric",
    month: "short",
  });

  function toggleCollapse(catId: string) {
    setCollapsedCats((prev) => {
      const next = new Set(prev);
      if (next.has(catId)) next.delete(catId);
      else next.add(catId);
      return next;
    });
  }

  const ev = event!;

  function handleItemStatusChange(categoryId: string, item: ChecklistItem) {
    updateChecklistItem(ev.id, categoryId, item);
  }

  function handleItemNoteChange(categoryId: string, item: ChecklistItem) {
    updateChecklistItem(ev.id, categoryId, item);
  }

  async function handleExportPdf() {
    if (exporting) return;
    setExporting(true);
    try {
      await exportChecklistToPdf(ev);
    } catch (err) {
      Alert.alert("Error al exportar", "No se pudo generar el PDF. Inténtalo de nuevo.");
    } finally {
      setExporting(false);
    }
  }

  function handleMarkAllVerified() {
    Alert.alert(
      "¿Marcar todo como verificado?",
      'Los ítems pendientes serán marcados como verificados. Los "no aplica" no se modificarán.',
      [
        { text: "Cancelar", style: "cancel" },
        {
          text: "Marcar todo",
          onPress: () => {
            for (const cat of ev.checklist) {
              for (const item of cat.items) {
                if (item.status === "pending") {
                  updateChecklistItem(ev.id, cat.id, {
                    ...item,
                    status: "verified",
                  });
                }
              }
            }
          },
        },
      ],
    );
  }

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: colors.background }]}>
      {/* Header */}
      <View
        style={[
          styles.header,
          {
            backgroundColor: isDark ? stageColor.subtleDark : stageColor.subtle,
            borderBottomColor: `${stageColor.primary}30`,
          },
        ]}
      >
        <View style={styles.headerTop}>
          <Pressable
            onPress={() => router.back()}
            hitSlop={8}
            style={styles.backBtn}
          >
            <Ionicons name="arrow-back" size={24} color={colors.text} />
          </Pressable>
          <View style={styles.headerInfo}>
            <Text
              style={[styles.eventName, { color: colors.text }]}
              numberOfLines={1}
            >
              {event.name}
            </Text>
            <View style={styles.headerMeta}>
              {event.location && (
                <View style={styles.metaChip}>
                  <Ionicons
                    name="location-outline"
                    size={12}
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
              <View style={styles.metaChip}>
                <Ionicons
                  name="calendar-outline"
                  size={12}
                  color={isDark ? stageColor.textDark : stageColor.text}
                />
                <Text
                  style={[
                    styles.metaText,
                    { color: isDark ? stageColor.textDark : stageColor.text },
                  ]}
                >
                  {formattedDate}
                </Text>
              </View>
            </View>
          </View>
          <Pressable
            onPress={handleExportPdf}
            hitSlop={8}
            style={styles.detailBtn}
            disabled={exporting}
          >
            {exporting ? (
              <ActivityIndicator size="small" color={colors.text} />
            ) : (
              <Ionicons name="share-outline" size={22} color={colors.text} />
            )}
          </Pressable>
          <Pressable
            onPress={() => router.push(`/event/${event.id}` as never)}
            hitSlop={8}
            style={styles.detailBtn}
          >
            <Ionicons
              name="information-circle-outline"
              size={22}
              color={colors.text}
            />
          </Pressable>
        </View>

        {/* Global progress */}
        <View style={styles.progressContainer}>
          <ProgressBar
            value={progress.percentage}
            stage={event.stage}
            size="md"
          />
          <Text
            style={[
              styles.progressDetail,
              { color: isDark ? stageColor.textDark : stageColor.text },
            ]}
          >
            {progress.verified} verificados · {progress.notApplicable} no
            aplican ·{" "}
            {progress.total - progress.verified - progress.notApplicable}{" "}
            pendientes
          </Text>
        </View>
      </View>

      <ScrollView
        contentContainerStyle={styles.scroll}
        showsVerticalScrollIndicator={false}
      >
        {event.checklist.map((cat) => {
          const catVerified = cat.items.filter(
            (i) => i.status !== "pending",
          ).length;
          const isCollapsed = collapsedCats.has(cat.id);
          const catComplete =
            catVerified === cat.items.length && cat.items.length > 0;

          return (
            <View
              key={cat.id}
              style={[
                styles.categoryBlock,
                {
                  backgroundColor: colors.surface,
                  borderColor: colors.border,
                  ...Shadows.sm,
                },
              ]}
            >
              {/* Category header */}
              <Pressable
                onPress={() => toggleCollapse(cat.id)}
                style={[
                  styles.categoryHeader,
                  {
                    borderBottomColor: isCollapsed
                      ? "transparent"
                      : colors.border,
                  },
                ]}
              >
                <View style={styles.catHeaderLeft}>
                  <View
                    style={[
                      styles.catDot,
                      {
                        backgroundColor: catComplete
                          ? stageColor.primary
                          : colors.border,
                      },
                    ]}
                  />
                  <Text style={[styles.categoryName, { color: colors.text }]}>
                    {cat.name}
                  </Text>
                </View>
                <View style={styles.catHeaderRight}>
                  <Text
                    style={[
                      styles.catCounter,
                      {
                        color: catComplete
                          ? stageColor.primary
                          : colors.textTertiary,
                      },
                    ]}
                  >
                    {catVerified}/{cat.items.length}
                  </Text>
                  <Ionicons
                    name={isCollapsed ? "chevron-down" : "chevron-up"}
                    size={16}
                    color={colors.textTertiary}
                  />
                </View>
              </Pressable>

              {/* Items */}
              {!isCollapsed &&
                cat.items.map((item) => (
                  <ChecklistItemRow
                    key={item.id}
                    item={item}
                    onStatusChange={(updated) =>
                      handleItemStatusChange(cat.id, updated)
                    }
                    onNoteChange={(updated) =>
                      handleItemNoteChange(cat.id, updated)
                    }
                  />
                ))}
            </View>
          );
        })}

        {/* Mark all button */}
        {progress.percentage < 100 && (
          <Pressable
            onPress={handleMarkAllVerified}
            style={({ pressed }) => [
              styles.markAllBtn,
              { borderColor: stageColor.primary },
              pressed && { opacity: 0.85 },
            ]}
          >
            <Ionicons
              name="checkmark-done-outline"
              size={20}
              color={stageColor.primary}
            />
            <Text style={[styles.markAllLabel, { color: stageColor.primary }]}>
              Marcar todo como verificado
            </Text>
          </Pressable>
        )}

        {/* All done state */}
        {progress.percentage === 100 && (
          <View
            style={[
              styles.allDoneBanner,
              {
                backgroundColor: StageColors.production.subtle,
                borderColor: `${StageColors.production.primary}30`,
              },
            ]}
          >
            <Ionicons
              name="checkmark-circle"
              size={28}
              color={StageColors.production.primary}
            />
            <View>
              <Text
                style={[
                  styles.allDoneTitle,
                  { color: StageColors.production.text },
                ]}
              >
                ¡Set completo!
              </Text>
              <Text
                style={[
                  styles.allDoneDesc,
                  { color: StageColors.production.text },
                ]}
              >
                Todos los ítems han sido revisados.
              </Text>
            </View>
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  centered: { flex: 1, alignItems: "center", justifyContent: "center" },
  header: { paddingBottom: Spacing.base, borderBottomWidth: 1 },
  headerTop: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: Spacing.base,
    paddingTop: Spacing.sm,
    gap: Spacing.sm,
  },
  backBtn: {
    width: 44,
    height: 44,
    alignItems: "center",
    justifyContent: "center",
  },
  headerInfo: { flex: 1 },
  eventName: {
    fontSize: Typography.size.lg,
    fontWeight: Typography.weight.bold,
  },
  headerMeta: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: Spacing.sm,
    marginTop: 2,
  },
  metaChip: { flexDirection: "row", alignItems: "center", gap: 3 },
  metaText: { fontSize: Typography.size.xs },
  detailBtn: {
    width: 44,
    height: 44,
    alignItems: "center",
    justifyContent: "center",
  },
  progressContainer: {
    paddingHorizontal: Spacing.base,
    gap: 6,
    marginTop: Spacing.sm,
  },
  progressDetail: { fontSize: Typography.size.xs },
  scroll: {
    padding: Spacing.base,
    gap: Spacing.sm,
    paddingBottom: Spacing["4xl"],
  },
  // Category
  categoryBlock: {
    borderRadius: Radius.lg,
    borderWidth: 1,
    overflow: "hidden",
  },
  categoryHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    padding: Spacing.base,
    borderBottomWidth: StyleSheet.hairlineWidth,
    minHeight: 52,
  },
  catHeaderLeft: {
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.sm,
    flex: 1,
  },
  catDot: { width: 8, height: 8, borderRadius: 999 },
  categoryName: {
    fontSize: Typography.size.base,
    fontWeight: Typography.weight.semibold,
  },
  catHeaderRight: {
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.sm,
  },
  catCounter: { fontSize: Typography.size.sm, fontWeight: "600" },
  // Actions
  markAllBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: Spacing.sm,
    borderWidth: 1.5,
    borderRadius: Radius.lg,
    height: 52,
    minHeight: 44,
  },
  markAllLabel: {
    fontSize: Typography.size.base,
    fontWeight: Typography.weight.semibold,
  },
  allDoneBanner: {
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.md,
    padding: Spacing.base,
    borderRadius: Radius.lg,
    borderWidth: 1,
  },
  allDoneTitle: {
    fontSize: Typography.size.md,
    fontWeight: Typography.weight.bold,
  },
  allDoneDesc: { fontSize: Typography.size.sm },
});
