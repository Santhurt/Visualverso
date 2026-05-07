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
import { router } from "expo-router";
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

const SHOOT_OPTIONS: { key: ShootType; label: string }[] = [
  { key: "interior", label: "Interior" },
  { key: "exterior", label: "Exterior" },
  { key: "mixed", label: "Mixto" },
];

const LIGHT_OPTIONS: { key: LightCondition; label: string }[] = [
  { key: "day", label: "Día" },
  { key: "night", label: "Noche" },
  { key: "controlled", label: "Controlada" },
];

const DEFAULT_CATEGORIES = [
  "Cámara",
  "Audio",
  "Iluminación",
  "Soporte",
  "Datos",
];

export default function NewTemplateScreen() {
  const scheme = useColorScheme() ?? "light";
  const isDark = scheme === "dark";
  const colors = Colors[isDark ? "dark" : "light"];
  const { state, addTemplate } = useAppStore();

  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [shootType, setShootType] = useState<ShootType>("interior");
  const [lightCond, setLightCond] = useState<LightCondition>("controlled");
  const [categories, setCategories] = useState<TemplateCategory[]>([]);
  const [newCatName, setNewCatName] = useState("");
  const [nameError, setNameError] = useState("");

  function addCategory(catName: string) {
    const trimmed = catName.trim();
    if (!trimmed) return;
    const newCat: TemplateCategory = {
      id: generateId(),
      templateId: "",
      name: trimmed,
      order: categories.length,
      items: [],
    };
    setCategories([...categories, newCat]);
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
      (t) => t.name.toLowerCase() === trimmedName.toLowerCase(),
    );
    if (nameExists) {
      setNameError("Ya existe una plantilla con ese nombre.");
      return;
    }
    if (
      categories.length === 0 ||
      categories.every((c) => c.items.length === 0)
    ) {
      Alert.alert(
        "Plantilla incompleta",
        "Agrega al menos una categoría con un ítem.",
      );
      return;
    }

    const templateId = generateId();
    addTemplate({
      id: templateId,
      name: trimmedName,
      description: description.trim() || null,
      shootType,
      lightCondition: lightCond,
      isPredefined: false,
      isHidden: false,
      createdAt: Date.now(),
      updatedAt: Date.now(),
      categories: categories.map((cat, i) => ({
        ...cat,
        templateId,
        order: i,
        items: cat.items.map((item, j) => ({ ...item, order: j })),
      })),
    });
    Toast.show({ type: "success", text1: "Plantilla creada", text2: trimmedName });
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
          Nueva plantilla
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
          {/* Name */}
          <View style={styles.formField}>
            <Text style={[styles.label, { color: colors.text }]}>Nombre *</Text>
            <TextInput
              value={name}
              onChangeText={(v) => {
                setName(v);
                if (nameError) setNameError("");
              }}
              placeholder="ej. Documental exterior"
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

          {/* Description */}
          <View style={styles.formField}>
            <Text style={[styles.label, { color: colors.text }]}>
              Descripción
            </Text>
            <TextInput
              value={description}
              onChangeText={setDescription}
              placeholder="Descripción breve del tipo de producción"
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

          {/* Shoot type + light */}
          <View style={styles.row}>
            <View style={{ flex: 1 }}>
              <View style={styles.formField}>
                <Text style={[styles.label, { color: colors.text }]}>
                  Rodaje
                </Text>
                <View style={styles.chipCol}>
                  {SHOOT_OPTIONS.map((opt) => (
                    <Pressable
                      key={opt.key}
                      onPress={() => setShootType(opt.key)}
                      style={[
                        styles.chip,
                        {
                          backgroundColor:
                            shootType === opt.key
                              ? colors.primary
                              : colors.surface,
                          borderColor:
                            shootType === opt.key
                              ? colors.primary
                              : colors.border,
                        },
                      ]}
                    >
                      <Text
                        style={[
                          styles.chipLabel,
                          {
                            color: shootType === opt.key ? "#fff" : colors.text,
                          },
                        ]}
                      >
                        {opt.label}
                      </Text>
                    </Pressable>
                  ))}
                </View>
              </View>
            </View>
            <View style={{ flex: 1 }}>
              <View style={styles.formField}>
                <Text style={[styles.label, { color: colors.text }]}>Luz</Text>
                <View style={styles.chipCol}>
                  {LIGHT_OPTIONS.map((opt) => (
                    <Pressable
                      key={opt.key}
                      onPress={() => setLightCond(opt.key)}
                      style={[
                        styles.chip,
                        {
                          backgroundColor:
                            lightCond === opt.key
                              ? colors.primary
                              : colors.surface,
                          borderColor:
                            lightCond === opt.key
                              ? colors.primary
                              : colors.border,
                        },
                      ]}
                    >
                      <Text
                        style={[
                          styles.chipLabel,
                          {
                            color: lightCond === opt.key ? "#fff" : colors.text,
                          },
                        ]}
                      >
                        {opt.label}
                      </Text>
                    </Pressable>
                  ))}
                </View>
              </View>
            </View>
          </View>

          {/* Quick add default categories */}
          {categories.length === 0 && (
            <View style={styles.formField}>
              <Text style={[styles.label, { color: colors.text }]}>
                Categorías sugeridas
              </Text>
              <View style={styles.chipWrap}>
                {DEFAULT_CATEGORIES.map((cat) => (
                  <Pressable
                    key={cat}
                    onPress={() => addCategory(cat)}
                    style={[
                      styles.suggestedChip,
                      {
                        backgroundColor: colors.surface,
                        borderColor: colors.border,
                      },
                    ]}
                  >
                    <Ionicons
                      name="add"
                      size={14}
                      color={StageColors.preproduction.primary}
                    />
                    <Text style={[styles.chipLabel, { color: colors.text }]}>
                      {cat}
                    </Text>
                  </Pressable>
                ))}
              </View>
            </View>
          )}

          {/* Categories */}
          <View style={styles.formField}>
            <Text style={[styles.label, { color: colors.text }]}>
              Categorías e ítems *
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

            {/* Add category */}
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
      {/* Add item */}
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
  row: { flexDirection: "row", gap: Spacing.md },
  chipCol: { gap: Spacing.sm },
  chip: {
    paddingHorizontal: Spacing.sm,
    paddingVertical: Spacing.sm,
    borderRadius: Radius.md,
    borderWidth: 1,
    alignItems: "center",
    minHeight: 44,
    justifyContent: "center",
  },
  chipLabel: { fontSize: Typography.size.sm, fontWeight: "500" },
  chipWrap: { flexDirection: "row", flexWrap: "wrap", gap: Spacing.sm },
  suggestedChip: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    borderRadius: Radius.full,
    borderWidth: 1,
    minHeight: 44,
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
});
