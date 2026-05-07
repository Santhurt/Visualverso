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
} from "@/constants/theme";
import { useColorScheme } from "@/hooks/use-color-scheme";
import { useAppStore } from "@/store/app-store";
import Toast from "react-native-toast-message";

const SHOOT_LABELS = {
  interior: "Interior",
  exterior: "Exterior",
  mixed: "Mixto",
};
const LIGHT_LABELS = { day: "Día", night: "Noche", controlled: "Controlada" };

export default function TemplateDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const scheme = useColorScheme() ?? "light";
  const isDark = scheme === "dark";
  const colors = Colors[isDark ? "dark" : "light"];
  const { state, removeTemplate, toggleTemplateHidden, addTemplate } =
    useAppStore();
  const [collapsed, setCollapsed] = useState<Set<string>>(new Set());

  const templateMaybe = state.templates.find((t) => t.id === id);

  if (!templateMaybe) {
    return (
      <SafeAreaView
        style={[styles.safe, { backgroundColor: colors.background }]}
      >
        <View style={styles.centered}>
          <Text style={{ color: colors.textSecondary }}>
            Plantilla no encontrada
          </Text>
          <Pressable onPress={() => router.back()}>
            <Text style={{ color: colors.primary }}>Volver</Text>
          </Pressable>
        </View>
      </SafeAreaView>
    );
  }

  const template = templateMaybe;
  const totalItems = template.categories.reduce(
    (acc, cat) => acc + cat.items.length,
    0,
  );
  const activeItems = template.categories.reduce(
    (acc, cat) => acc + cat.items.filter((i) => i.defaultActive).length,
    0,
  );

  function toggleCat(catId: string) {
    setCollapsed((prev) => {
      const next = new Set(prev);
      if (next.has(catId)) next.delete(catId);
      else next.add(catId);
      return next;
    });
  }

  function handleDuplicate() {
    const newId = Math.random().toString(36).slice(2) + Date.now().toString(36);
    addTemplate({
      id: newId,
      name: `Copia de ${template.name}`,
      description: template.description,
      shootType: template.shootType,
      lightCondition: template.lightCondition,
      isPredefined: false,
      isHidden: false,
      createdAt: Date.now(),
      updatedAt: Date.now(),
      categories: template.categories.map((cat) => ({
        ...cat,
        id: Math.random().toString(36).slice(2),
        templateId: newId,
        items: cat.items.map((item) => ({
          ...item,
          id: Math.random().toString(36).slice(2),
        })),
      })),
    });
    Toast.show({ type: "success", text1: "Plantilla duplicada", text2: `Copia de ${template.name}` });
    router.back();
  }

  function handleDelete() {
    const eventsUsing = state.events.filter(
      (e) => e.templateId === template.id,
    ).length;
    if (template.isPredefined) {
      Alert.alert(
        "Plantilla predefinida",
        "Las plantillas VISUAVERSO no pueden eliminarse, pero puedes ocultarlas del listado.",
        [
          { text: "Cancelar", style: "cancel" },
          {
            text: "Ocultar",
            onPress: () => {
              toggleTemplateHidden(template.id);
              Toast.show({ type: "info", text1: "Plantilla ocultada del listado" });
              router.back();
            },
          },
        ],
      );
      return;
    }
    Alert.alert(
      "Eliminar plantilla",
      eventsUsing > 0
        ? `Esta plantilla está usada en ${eventsUsing} evento(s). Los eventos conservarán su checklist. ¿Continuar?`
        : "¿Eliminar esta plantilla?",
      [
        { text: "Cancelar", style: "cancel" },
        {
          text: "Eliminar",
          style: "destructive",
          onPress: () => {
            removeTemplate(template.id);
            Toast.show({ type: "success", text1: "Plantilla eliminada" });
            router.back();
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
          Detalle de plantilla
        </Text>
        <View style={styles.headerActions}>
          <Pressable
            onPress={() =>
              router.push(`/template/${template.id}/edit` as never)
            }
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
                ? StageColors.preproduction.subtleDark
                : StageColors.preproduction.subtle,
              borderColor: `${StageColors.preproduction.primary}30`,
            },
          ]}
        >
          <View style={styles.heroTop}>
            <View
              style={[
                styles.heroIcon,
                { backgroundColor: isDark ? "#2A284A" : "#E0DEF8" },
              ]}
            >
              <Ionicons
                name="layers-outline"
                size={28}
                color={StageColors.preproduction.primary}
              />
            </View>
            {template.isPredefined && (
              <View
                style={[
                  styles.predefinedBadge,
                  {
                    backgroundColor: isDark ? "#1E1C3A" : "#F0EFFB",
                    borderColor: `${StageColors.preproduction.primary}30`,
                  },
                ]}
              >
                <Text
                  style={[
                    styles.predefinedLabel,
                    { color: StageColors.preproduction.primary },
                  ]}
                >
                  VISUAVERSO
                </Text>
              </View>
            )}
          </View>
          <Text style={[styles.templateName, { color: colors.text }]}>
            {template.name}
          </Text>
          {template.description && (
            <Text
              style={[styles.templateDesc, { color: colors.textSecondary }]}
            >
              {template.description}
            </Text>
          )}
          <View style={styles.metaRow}>
            <View style={styles.metaChip}>
              <Ionicons
                name="home-outline"
                size={13}
                color={
                  isDark
                    ? StageColors.preproduction.textDark
                    : StageColors.preproduction.text
                }
              />
              <Text
                style={[
                  styles.metaText,
                  {
                    color: isDark
                      ? StageColors.preproduction.textDark
                      : StageColors.preproduction.text,
                  },
                ]}
              >
                {SHOOT_LABELS[template.shootType]}
              </Text>
            </View>
            <View style={styles.metaChip}>
              <Ionicons
                name="sunny-outline"
                size={13}
                color={
                  isDark
                    ? StageColors.preproduction.textDark
                    : StageColors.preproduction.text
                }
              />
              <Text
                style={[
                  styles.metaText,
                  {
                    color: isDark
                      ? StageColors.preproduction.textDark
                      : StageColors.preproduction.text,
                  },
                ]}
              >
                {LIGHT_LABELS[template.lightCondition]}
              </Text>
            </View>
            <View style={styles.metaChip}>
              <Ionicons
                name="checkbox-outline"
                size={13}
                color={
                  isDark
                    ? StageColors.preproduction.textDark
                    : StageColors.preproduction.text
                }
              />
              <Text
                style={[
                  styles.metaText,
                  {
                    color: isDark
                      ? StageColors.preproduction.textDark
                      : StageColors.preproduction.text,
                  },
                ]}
              >
                {activeItems}/{totalItems} activos
              </Text>
            </View>
          </View>
        </View>

        {/* Actions */}
        <View style={styles.actionsRow}>
          <Pressable
            onPress={() => router.push("/event/new" as never)}
            style={({ pressed }) => [
              styles.actionBtn,
              { backgroundColor: StageColors.preproduction.primary },
              pressed && { opacity: 0.85 },
            ]}
          >
            <Ionicons name="add-circle-outline" size={18} color="#fff" />
            <Text style={styles.actionBtnLabel}>Usar en evento</Text>
          </Pressable>
          <Pressable
            onPress={handleDuplicate}
            style={({ pressed }) => [
              styles.actionBtnOutline,
              { borderColor: colors.border, backgroundColor: colors.surface },
              pressed && { opacity: 0.85 },
            ]}
          >
            <Ionicons name="copy-outline" size={18} color={colors.text} />
            <Text
              style={[styles.actionBtnOutlineLabel, { color: colors.text }]}
            >
              Duplicar
            </Text>
          </Pressable>
        </View>

        {/* Categories & items */}
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: colors.text }]}>
            Ítems de equipamiento
          </Text>
          {template.categories.map((cat) => {
            const isCollapsed = collapsed.has(cat.id);
            return (
              <View
                key={cat.id}
                style={[
                  styles.catBlock,
                  {
                    backgroundColor: colors.surface,
                    borderColor: colors.border,
                    ...Shadows.sm,
                  },
                ]}
              >
                <Pressable
                  onPress={() => toggleCat(cat.id)}
                  style={[
                    styles.catHeader,
                    {
                      borderBottomColor: isCollapsed
                        ? "transparent"
                        : colors.border,
                    },
                  ]}
                >
                  <Text style={[styles.catName, { color: colors.text }]}>
                    {cat.name}
                  </Text>
                  <View style={styles.catRight}>
                    <Text
                      style={[styles.catCount, { color: colors.textTertiary }]}
                    >
                      {cat.items.length} ítems
                    </Text>
                    <Ionicons
                      name={isCollapsed ? "chevron-down" : "chevron-up"}
                      size={16}
                      color={colors.textTertiary}
                    />
                  </View>
                </Pressable>
                {!isCollapsed &&
                  cat.items.map((item) => (
                    <View
                      key={item.id}
                      style={[
                        styles.itemRow,
                        { borderBottomColor: colors.border },
                      ]}
                    >
                      <Ionicons
                        name={
                          item.defaultActive
                            ? "ellipse-outline"
                            : "remove-circle-outline"
                        }
                        size={18}
                        color={
                          item.defaultActive
                            ? colors.textSecondary
                            : colors.textTertiary
                        }
                      />
                      <Text
                        style={[
                          styles.itemName,
                          {
                            color: item.defaultActive
                              ? colors.text
                              : colors.textTertiary,
                          },
                        ]}
                      >
                        {item.name}
                      </Text>
                      {!item.defaultActive && (
                        <Text
                          style={[
                            styles.inactiveLabel,
                            { color: colors.textTertiary },
                          ]}
                        >
                          No aplica
                        </Text>
                      )}
                    </View>
                  ))}
              </View>
            );
          })}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  centered: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    gap: Spacing.md,
  },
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
  headerActions: { flexDirection: "row" },
  scroll: {
    padding: Spacing.base,
    gap: Spacing.base,
    paddingBottom: Spacing["4xl"],
  },
  hero: {
    borderRadius: Radius.lg,
    borderWidth: 1,
    padding: Spacing.base,
    gap: Spacing.sm,
  },
  heroTop: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  heroIcon: {
    width: 52,
    height: 52,
    borderRadius: Radius.md,
    alignItems: "center",
    justifyContent: "center",
  },
  predefinedBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: Radius.sm,
    borderWidth: 1,
  },
  predefinedLabel: { fontSize: 10, fontWeight: "700", letterSpacing: 0.5 },
  templateName: {
    fontSize: Typography.size["2xl"],
    fontWeight: Typography.weight.bold,
    letterSpacing: -0.3,
  },
  templateDesc: { fontSize: Typography.size.base, lineHeight: 22 },
  metaRow: {
    flexDirection: "row",
    gap: Spacing.md,
    flexWrap: "wrap",
    marginTop: 4,
  },
  metaChip: { flexDirection: "row", alignItems: "center", gap: 4 },
  metaText: { fontSize: Typography.size.sm, fontWeight: "500" },
  actionsRow: { flexDirection: "row", gap: Spacing.sm },
  actionBtn: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
    height: 48,
    borderRadius: Radius.md,
    minHeight: 44,
  },
  actionBtnLabel: {
    color: "#fff",
    fontWeight: "600",
    fontSize: Typography.size.base,
  },
  actionBtnOutline: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
    height: 48,
    borderRadius: Radius.md,
    borderWidth: 1,
    minHeight: 44,
  },
  actionBtnOutlineLabel: { fontWeight: "600", fontSize: Typography.size.base },
  section: { gap: Spacing.sm },
  sectionTitle: {
    fontSize: Typography.size.lg,
    fontWeight: Typography.weight.semibold,
  },
  catBlock: { borderRadius: Radius.lg, borderWidth: 1, overflow: "hidden" },
  catHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    padding: Spacing.base,
    borderBottomWidth: StyleSheet.hairlineWidth,
    minHeight: 52,
  },
  catName: {
    fontSize: Typography.size.base,
    fontWeight: Typography.weight.semibold,
  },
  catRight: { flexDirection: "row", alignItems: "center", gap: Spacing.sm },
  catCount: { fontSize: Typography.size.sm },
  itemRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.md,
    paddingHorizontal: Spacing.base,
    paddingVertical: 12,
    borderBottomWidth: StyleSheet.hairlineWidth,
    minHeight: 44,
  },
  itemName: { flex: 1, fontSize: Typography.size.base },
  inactiveLabel: { fontSize: 11, fontStyle: "italic" },
});
