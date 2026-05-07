import React, { useMemo, useState } from "react";
import {
  View,
  Text,
  ScrollView,
  Pressable,
  StyleSheet,
  TextInput,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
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
import { TemplateCard } from "@/components/ui/template-card";
import { EmptyState } from "@/components/ui/empty-state";

export default function TemplatesScreen() {
  const scheme = useColorScheme() ?? "light";
  const isDark = scheme === "dark";
  const colors = Colors[isDark ? "dark" : "light"];
  const { state } = useAppStore();
  const [search, setSearch] = useState("");

  const { predefined, custom } = useMemo(() => {
    const all = state.templates.filter((t) => !t.isHidden);
    const q = search.toLowerCase().trim();
    const filtered = q
      ? all.filter(
          (t) =>
            t.name.toLowerCase().includes(q) ||
            t.description?.toLowerCase().includes(q),
        )
      : all;
    return {
      predefined: filtered.filter((t) => t.isPredefined),
      custom: filtered.filter((t) => !t.isPredefined),
    };
  }, [state.templates, search]);

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: colors.background }]}>
      {/* Header */}
      <View style={styles.topBar}>
        <Text style={[styles.screenTitle, { color: colors.text }]}>
          Plantillas
        </Text>
        <Pressable
          onPress={() => router.push("/template/new" as never)}
          style={({ pressed }) => [
            styles.addBtn,
            { backgroundColor: StageColors.preproduction.primary },
            pressed && { opacity: 0.8, transform: [{ scale: 0.95 }] },
          ]}
        >
          <Ionicons name="add" size={22} color="#fff" />
        </Pressable>
      </View>

      {/* Search */}
      <View style={styles.searchContainer}>
        <View
          style={[
            styles.searchBar,
            { backgroundColor: colors.surface, borderColor: colors.border },
          ]}
        >
          <Ionicons
            name="search-outline"
            size={18}
            color={colors.textSecondary}
          />
          <TextInput
            value={search}
            onChangeText={setSearch}
            placeholder="Buscar plantillas..."
            placeholderTextColor={colors.textTertiary}
            style={[styles.searchInput, { color: colors.text }]}
            returnKeyType="search"
            clearButtonMode="while-editing"
          />
          {search.length > 0 && (
            <Pressable onPress={() => setSearch("")} hitSlop={8}>
              <Ionicons
                name="close-circle"
                size={18}
                color={colors.textTertiary}
              />
            </Pressable>
          )}
        </View>
      </View>

      <ScrollView
        contentContainerStyle={styles.scroll}
        showsVerticalScrollIndicator={false}
      >
        {/* Predefined */}
        {predefined.length > 0 && (
          <View style={styles.section}>
            <View style={styles.sectionHeader}>
              <View
                style={[
                  styles.sectionIcon,
                  {
                    backgroundColor: isDark
                      ? StageColors.preproduction.subtleDark
                      : StageColors.preproduction.subtle,
                  },
                ]}
              >
                <Ionicons
                  name="star-outline"
                  size={14}
                  color={StageColors.preproduction.primary}
                />
              </View>
              <Text style={[styles.sectionTitle, { color: colors.text }]}>
                Plantillas VISUAVERSO
              </Text>
            </View>
            {predefined.map((t) => (
              <TemplateCard key={t.id} template={t} />
            ))}
          </View>
        )}

        {/* Custom */}
        {custom.length > 0 && (
          <View style={styles.section}>
            <View style={styles.sectionHeader}>
              <View
                style={[
                  styles.sectionIcon,
                  { backgroundColor: isDark ? colors.border : "#F4F4F8" },
                ]}
              >
                <Ionicons
                  name="person-outline"
                  size={14}
                  color={colors.textSecondary}
                />
              </View>
              <Text style={[styles.sectionTitle, { color: colors.text }]}>
                Mis plantillas
              </Text>
            </View>
            {custom.map((t) => (
              <TemplateCard key={t.id} template={t} />
            ))}
          </View>
        )}

        {/* Empty */}
        {predefined.length === 0 && custom.length === 0 && (
          <EmptyState
            icon="layers-outline"
            title={search ? "Sin resultados" : "Sin plantillas"}
            description={
              search
                ? `No se encontraron plantillas para "${search}".`
                : "Crea tu primera plantilla personalizada o usa las predefinidas de VISUAVERSO."
            }
            action={
              !search ? (
                <Pressable
                  onPress={() => router.push("/template/new" as never)}
                  style={({ pressed }) => [
                    styles.emptyAction,
                    { backgroundColor: StageColors.preproduction.primary },
                    pressed && { opacity: 0.85 },
                  ]}
                >
                  <Ionicons name="add" size={18} color="#fff" />
                  <Text style={styles.emptyActionLabel}>Crear plantilla</Text>
                </Pressable>
              ) : undefined
            }
          />
        )}

        {/* FAB hint when has content */}
        {(predefined.length > 0 || custom.length > 0) && (
          <View style={styles.fabHint}>
            <Ionicons
              name="information-circle-outline"
              size={14}
              color={colors.textTertiary}
            />
            <Text style={[styles.fabHintText, { color: colors.textTertiary }]}>
              Toca una plantilla para ver detalles o usarla en un nuevo evento.
            </Text>
          </View>
        )}
      </ScrollView>

      {/* FAB */}
      <Pressable
        onPress={() => router.push("/template/new" as never)}
        style={({ pressed }) => [
          styles.fab,
          { backgroundColor: StageColors.preproduction.primary, ...Shadows.lg },
          pressed && { opacity: 0.85, transform: [{ scale: 0.95 }] },
        ]}
      >
        <Ionicons name="add" size={28} color="#fff" />
      </Pressable>
    </SafeAreaView>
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
    paddingBottom: Spacing.sm,
  },
  screenTitle: {
    fontSize: Typography.size["3xl"],
    fontWeight: Typography.weight.bold,
    letterSpacing: -0.5,
  },
  addBtn: {
    width: 44,
    height: 44,
    borderRadius: 999,
    alignItems: "center",
    justifyContent: "center",
  },
  searchContainer: {
    paddingHorizontal: Spacing.base,
    paddingBottom: Spacing.base,
  },
  searchBar: {
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.sm,
    borderWidth: 1,
    borderRadius: Radius.md,
    paddingHorizontal: Spacing.base,
    height: 48,
  },
  searchInput: { flex: 1, fontSize: Typography.size.base },
  scroll: {
    paddingHorizontal: Spacing.base,
    paddingBottom: 100,
    gap: Spacing["2xl"],
  },
  section: { gap: 0 },
  sectionHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.sm,
    marginBottom: Spacing.md,
  },
  sectionIcon: {
    width: 26,
    height: 26,
    borderRadius: 6,
    alignItems: "center",
    justifyContent: "center",
  },
  sectionTitle: {
    fontSize: Typography.size.md,
    fontWeight: Typography.weight.semibold,
  },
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
  fabHint: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 6,
    marginTop: -Spacing.base,
  },
  fabHintText: { flex: 1, fontSize: Typography.size.xs, lineHeight: 16 },
  fab: {
    position: "absolute",
    bottom: 24,
    right: Spacing.base,
    width: 56,
    height: 56,
    borderRadius: 999,
    alignItems: "center",
    justifyContent: "center",
  },
});
