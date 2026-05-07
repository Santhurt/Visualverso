import React, { useState } from "react";
import {
  View,
  Text,
  ScrollView,
  Pressable,
  TextInput,
  StyleSheet,
  Platform,
  KeyboardAvoidingView,
  Alert,
  Switch,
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
} from "@/constants/theme";
import { useColorScheme } from "@/hooks/use-color-scheme";
import { useAppStore } from "@/store/app-store";
import {
  ShootType,
  LightCondition,
  TemplateCategory,
  TemplateItem,
} from "@/types";
import Toast from "react-native-toast-message";

function generateId() {
  return Math.random().toString(36).slice(2) + Date.now().toString(36);
}

export default function EditTemplateScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const scheme = useColorScheme() ?? "light";
  const isDark = scheme === "dark";
  const colors = Colors[isDark ? "dark" : "light"];
  const { state, updateTemplate } = useAppStore();

  const template = state.templates.find((t) => t.id === id);

  // All hooks must be declared before any conditional return.
  const [name, setName] = useState(template?.name ?? "");
  const [description, setDescription] = useState(template?.description ?? "");
  const [shootType, setShootType] = useState<ShootType>(template?.shootType ?? "interior");
  const [lightCond, setLightCond] = useState<LightCondition>(template?.lightCondition ?? "controlled");
  const [categories, setCategories] = useState<TemplateCategory[]>(template?.categories ?? []);
  const [newCatName, setNewCatName] = useState("");
  const [nameError, setNameError] = useState("");

  if (!template) return null;

  function addCategory(catName: string) {
    const trimmed = catName.trim();
    if (!trimmed) return;
    setCategories([
      ...categories,
      {
        id: generateId(),
        templateId: id,
        name: trimmed,
        order: categories.length,
        items: [],
      },
    ]);
    setNewCatName("");
  }

  function removeCategory(catId: string) {
    setCategories(categories.filter((c) => c.id !== catId));
  }

  function addItem(catId: string, itemName: string) {
    const trimmed = itemName.trim();
    if (!trimmed) return;
    setCategories(
      categories.map((cat) => {
        if (cat.id !== catId) return cat;
        return {
          ...cat,
          items: [
            ...cat.items,
            {
              id: generateId(),
              name: trimmed,
              defaultActive: true,
              order: cat.items.length,
            } satisfies TemplateItem,
          ],
        };
      }),
    );
  }

  function toggleItemActive(catId: string, itemId: string) {
    setCategories(
      categories.map((cat) => {
        if (cat.id !== catId) return cat;
        return {
          ...cat,
          items: cat.items.map((item) =>
            item.id === itemId
              ? { ...item, defaultActive: !item.defaultActive }
              : item,
          ),
        };
      }),
    );
  }

  function removeItem(catId: string, itemId: string) {
    setCategories(
      categories.map((cat) => {
        if (cat.id !== catId) return cat;
        return { ...cat, items: cat.items.filter((i) => i.id !== itemId) };
      }),
    );
  }

  function handleSave() {
    const trimmedName = name.trim();
    if (!trimmedName) {
      setNameError("El nombre es obligatorio.");
      return;
    }
    const nameExists = state.templates.some(
      (t) => t.id !== id && t.name.toLowerCase() === trimmedName.toLowerCase(),
    );
    if (nameExists) {
      setNameError("Ya existe una plantilla con ese nombre.");
      return;
    }
    updateTemplate({
      id: template!.id,
      name: trimmedName,
      description: description.trim() || null,
      shootType,
      lightCondition: lightCond,
      isPredefined: template!.isPredefined,
      isHidden: template!.isHidden,
      createdAt: template!.createdAt,
      updatedAt: Date.now(),
      categories: categories.map((cat, i) => ({
        ...cat,
        templateId: template!.id,
        order: i,
        items: cat.items.map((item, j) => ({ ...item, order: j })),
      })),
    });
    Toast.show({ type: "success", text1: "Plantilla actualizada" });
    router.back();
  }

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: colors.background }]}>
      <View style={[styles.header, { borderBottomColor: colors.border }]}>
        <Pressable
          onPress={() => router.back()}
          hitSlop={8}
          style={styles.headerBtn}
        >
          <Ionicons name="close" size={24} color={colors.text} />
        </Pressable>
        <Text style={[styles.headerTitle, { color: colors.text }]}>
          Editar plantilla
        </Text>
        <Pressable
          onPress={handleSave}
          style={({ pressed }) => [
            styles.saveBtn,
            { backgroundColor: StageColors.preproduction.primary },
            pressed && { opacity: 0.85 },
          ]}
        >
          <Text style={styles.saveBtnLabel}>Guardar</Text>
        </Pressable>
      </View>

      <KeyboardAvoidingView
        style={styles.kav}
        behavior="padding"
      >
        <ScrollView
          contentContainerStyle={styles.scroll}
          keyboardShouldPersistTaps="handled"
          keyboardDismissMode="interactive"
          automaticallyAdjustKeyboardInsets
          showsVerticalScrollIndicator={false}
        >
          <View style={styles.formField}>
            <Text style={[styles.label, { color: colors.text }]}>Nombre *</Text>
            <TextInput
              value={name}
              onChangeText={(v) => {
                setName(v);
                if (nameError) setNameError("");
              }}
              placeholder="Nombre de la plantilla"
              placeholderTextColor={colors.textTertiary}
              style={[
                styles.input,
                {
                  color: colors.text,
                  backgroundColor: colors.surface,
                  borderColor: nameError ? colors.error : colors.border,
                },
              ]}
            />
            {nameError ? (
              <Text style={[styles.error, { color: colors.error }]}>
                {nameError}
              </Text>
            ) : null}
          </View>

          <View style={styles.formField}>
            <Text style={[styles.label, { color: colors.text }]}>
              Descripción
            </Text>
            <TextInput
              value={description}
              onChangeText={setDescription}
              placeholder="Descripción breve"
              placeholderTextColor={colors.textTertiary}
              style={[
                styles.input,
                {
                  color: colors.text,
                  backgroundColor: colors.surface,
                  borderColor: colors.border,
                },
              ]}
            />
          </View>

          {/* Categories */}
          <View style={styles.formField}>
            <Text style={[styles.label, { color: colors.text }]}>
              Categorías e ítems
            </Text>
            {categories.map((cat) => (
              <CategoryEditor
                key={cat.id}
                category={cat}
                isDark={isDark}
                colors={colors}
                onAddItem={addItem}
                onToggleItem={toggleItemActive}
                onRemoveItem={removeItem}
                onRemoveCategory={removeCategory}
              />
            ))}
            <View
              style={[
                styles.addCatRow,
                { backgroundColor: colors.surface, borderColor: colors.border },
              ]}
            >
              <TextInput
                value={newCatName}
                onChangeText={setNewCatName}
                placeholder="Nueva categoría..."
                placeholderTextColor={colors.textTertiary}
                style={[styles.addCatInput, { color: colors.text }]}
                onSubmitEditing={() => addCategory(newCatName)}
                returnKeyType="done"
              />
              <Pressable
                onPress={() => addCategory(newCatName)}
                style={[
                  styles.addCatBtn,
                  { backgroundColor: StageColors.preproduction.primary },
                ]}
              >
                <Ionicons name="add" size={20} color="#fff" />
              </Pressable>
            </View>
          </View>

          <View
            style={[
              styles.notice,
              {
                backgroundColor: isDark ? colors.border : "#F8F8FC",
                borderColor: colors.border,
              },
            ]}
          >
            <Ionicons
              name="information-circle-outline"
              size={16}
              color={colors.textSecondary}
            />
            <Text style={[styles.noticeText, { color: colors.textSecondary }]}>
              Los cambios solo afectan eventos futuros. Los checklists ya
              creados no se modificarán.
            </Text>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

function CategoryEditor({
  category,
  isDark,
  colors,
  onAddItem,
  onToggleItem,
  onRemoveItem,
  onRemoveCategory,
}: any) {
  const [newItemName, setNewItemName] = useState("");
  return (
    <View
      style={[
        styles.catBlock,
        {
          backgroundColor: isDark ? colors.border : "#F8F8FC",
          borderColor: colors.border,
        },
      ]}
    >
      <View style={styles.catBlockHeader}>
        <Text style={[styles.catBlockName, { color: colors.text }]}>
          {category.name}
        </Text>
        <Pressable onPress={() => onRemoveCategory(category.id)} hitSlop={8}>
          <Ionicons
            name="close-circle-outline"
            size={20}
            color={colors.error}
          />
        </Pressable>
      </View>
      {category.items.map((item: TemplateItem) => (
        <View
          key={item.id}
          style={[styles.itemRow, { borderBottomColor: colors.border }]}
        >
          <Switch
            value={item.defaultActive}
            onValueChange={() => onToggleItem(category.id, item.id)}
            trackColor={{
              true: StageColors.preproduction.primary,
              false: colors.border,
            }}
            thumbColor={item.defaultActive ? "#fff" : colors.textTertiary}
          />
          <Text
            style={[
              styles.itemName,
              { color: item.defaultActive ? colors.text : colors.textTertiary },
            ]}
          >
            {item.name}
          </Text>
          <Pressable
            onPress={() => onRemoveItem(category.id, item.id)}
            hitSlop={8}
          >
            <Ionicons name="close" size={16} color={colors.textTertiary} />
          </Pressable>
        </View>
      ))}
      <View style={styles.addItemRow}>
        <TextInput
          value={newItemName}
          onChangeText={setNewItemName}
          placeholder="Agregar ítem..."
          placeholderTextColor={colors.textTertiary}
          style={[styles.addItemInput, { color: colors.text }]}
          onSubmitEditing={() => {
            onAddItem(category.id, newItemName);
            setNewItemName("");
          }}
          returnKeyType="done"
        />
        <Pressable
          onPress={() => {
            onAddItem(category.id, newItemName);
            setNewItemName("");
          }}
          hitSlop={8}
        >
          <Ionicons
            name="add-circle"
            size={24}
            color={StageColors.preproduction.primary}
          />
        </Pressable>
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
    textAlign: "center",
    fontSize: Typography.size.md,
    fontWeight: Typography.weight.semibold,
  },
  saveBtn: {
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    borderRadius: Radius.md,
    minHeight: 44,
    justifyContent: "center",
  },
  saveBtnLabel: {
    color: "#fff",
    fontWeight: "600",
    fontSize: Typography.size.base,
  },
  kav: { flex: 1 },
  scroll: {
    padding: Spacing.base,
    gap: Spacing.lg,
    paddingBottom: Spacing["4xl"],
  },
  formField: { gap: Spacing.sm },
  label: { fontSize: Typography.size.sm, fontWeight: Typography.weight.medium },
  error: { fontSize: Typography.size.sm },
  input: {
    borderWidth: 1,
    borderRadius: Radius.md,
    paddingHorizontal: Spacing.base,
    paddingVertical: Platform.OS === "ios" ? Spacing.md : Spacing.sm,
    fontSize: Typography.size.base,
    minHeight: 48,
  },
  catBlock: {
    borderRadius: Radius.md,
    borderWidth: 1,
    overflow: "hidden",
    marginBottom: Spacing.sm,
  },
  catBlockHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    padding: Spacing.base,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  catBlockName: {
    fontSize: Typography.size.base,
    fontWeight: Typography.weight.semibold,
  },
  itemRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.sm,
    paddingHorizontal: Spacing.base,
    paddingVertical: Spacing.sm,
    borderBottomWidth: StyleSheet.hairlineWidth,
    minHeight: 48,
  },
  itemName: { flex: 1, fontSize: Typography.size.base },
  addItemRow: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: Spacing.base,
    paddingVertical: Spacing.sm,
    gap: Spacing.sm,
  },
  addItemInput: { flex: 1, fontSize: Typography.size.base, minHeight: 44 },
  addCatRow: {
    flexDirection: "row",
    alignItems: "center",
    borderWidth: 1,
    borderRadius: Radius.md,
    overflow: "hidden",
    minHeight: 52,
  },
  addCatInput: {
    flex: 1,
    fontSize: Typography.size.base,
    paddingHorizontal: Spacing.base,
  },
  addCatBtn: {
    width: 52,
    height: 52,
    alignItems: "center",
    justifyContent: "center",
  },
  notice: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: Spacing.sm,
    padding: Spacing.md,
    borderRadius: Radius.md,
    borderWidth: 1,
  },
  noticeText: { flex: 1, fontSize: Typography.size.sm, lineHeight: 18 },
});
