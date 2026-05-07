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
import { StageBadge } from "@/components/ui/stage-badge";
import { Stage, ShootType, LightCondition } from "@/types";

const STAGE_OPTIONS: { key: Stage; label: string }[] = [
  { key: "preproduction", label: "Preproducción" },
  { key: "production", label: "Producción" },
  { key: "postproduction", label: "Postproducción" },
];

const SHOOT_OPTIONS: { key: ShootType; label: string; icon: string }[] = [
  { key: "interior", label: "Interior", icon: "home-outline" },
  { key: "exterior", label: "Exterior", icon: "sunny-outline" },
  { key: "mixed", label: "Mixto", icon: "partly-sunny-outline" },
];

const LIGHT_OPTIONS: { key: LightCondition; label: string; icon: string }[] = [
  { key: "day", label: "Día", icon: "sunny-outline" },
  { key: "night", label: "Noche", icon: "moon-outline" },
  { key: "controlled", label: "Controlada", icon: "bulb-outline" },
];

export default function EditEventScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const scheme = useColorScheme() ?? "light";
  const isDark = scheme === "dark";
  const colors = Colors[isDark ? "dark" : "light"];
  const { state, updateEvent } = useAppStore();

  const eventMaybe = state.events.find((e) => e.id === id);
  if (!eventMaybe) return null;
  const event = eventMaybe;

  const [name, setName] = useState(event.name);
  const [date, setDate] = useState(event.startDate);
  const [time, setTime] = useState(event.startTime ?? "");
  const [location, setLocation] = useState(event.location ?? "");
  const [stage, setStage] = useState<Stage>(event.stage);
  const [shootType, setShootType] = useState<ShootType>(event.shootType);
  const [lightCond, setLightCond] = useState<LightCondition>(
    event.lightCondition,
  );
  const [notes, setNotes] = useState(event.notes ?? "");
  const [nameError, setNameError] = useState("");

  function handleSave() {
    if (!name.trim()) {
      setNameError("El nombre es obligatorio.");
      return;
    }
    updateEvent({
      id: event.id,
      name: name.trim(),
      startDate: date,
      startTime: time.trim() || null,
      endDate: event.endDate,
      location: location.trim() || null,
      shootType,
      lightCondition: lightCond,
      stage,
      templateId: event.templateId,
      notes: notes.trim() || null,
      checklist: event.checklist,
      createdAt: event.createdAt,
      updatedAt: Date.now(),
    });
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
          Editar evento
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
        behavior={Platform.OS === "ios" ? "padding" : undefined}
      >
        <ScrollView
          contentContainerStyle={styles.scroll}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          {/* Template locked notice */}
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
              name="lock-closed-outline"
              size={16}
              color={colors.textSecondary}
            />
            <Text style={[styles.noticeText, { color: colors.textSecondary }]}>
              La plantilla asignada no puede modificarse. Si necesitas una
              plantilla diferente, crea un nuevo evento.
            </Text>
          </View>

          {/* Name */}
          <View style={styles.formField}>
            <Text style={[styles.label, { color: colors.text }]}>
              Nombre del evento *
            </Text>
            <TextInput
              value={name}
              onChangeText={(v) => {
                setName(v);
                if (nameError) setNameError("");
              }}
              placeholder="Nombre del evento"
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

          {/* Date + time */}
          <View style={styles.row}>
            <View style={{ flex: 2 }}>
              <View style={styles.formField}>
                <Text style={[styles.label, { color: colors.text }]}>
                  Fecha *
                </Text>
                <TextInput
                  value={date}
                  onChangeText={setDate}
                  placeholder="YYYY-MM-DD"
                  placeholderTextColor={colors.textTertiary}
                  style={[
                    styles.input,
                    {
                      color: colors.text,
                      backgroundColor: colors.surface,
                      borderColor: colors.border,
                    },
                  ]}
                  keyboardType="numbers-and-punctuation"
                />
              </View>
            </View>
            <View style={{ flex: 1 }}>
              <View style={styles.formField}>
                <Text style={[styles.label, { color: colors.text }]}>Hora</Text>
                <TextInput
                  value={time}
                  onChangeText={setTime}
                  placeholder="09:00"
                  placeholderTextColor={colors.textTertiary}
                  style={[
                    styles.input,
                    {
                      color: colors.text,
                      backgroundColor: colors.surface,
                      borderColor: colors.border,
                    },
                  ]}
                  keyboardType="numbers-and-punctuation"
                />
              </View>
            </View>
          </View>

          {/* Location */}
          <View style={styles.formField}>
            <Text style={[styles.label, { color: colors.text }]}>Locación</Text>
            <TextInput
              value={location}
              onChangeText={setLocation}
              placeholder="Locación del rodaje"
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

          {/* Stage */}
          <View style={styles.formField}>
            <Text style={[styles.label, { color: colors.text }]}>
              Etapa VISUAVERSO
            </Text>
            <View style={styles.stageGroup}>
              {STAGE_OPTIONS.map((opt) => (
                <Pressable
                  key={opt.key}
                  onPress={() => setStage(opt.key)}
                  style={[
                    styles.stageOption,
                    {
                      backgroundColor:
                        stage === opt.key
                          ? isDark
                            ? StageColors[opt.key].subtleDark
                            : StageColors[opt.key].subtle
                          : colors.surface,
                      borderColor:
                        stage === opt.key
                          ? StageColors[opt.key].primary
                          : colors.border,
                      borderWidth: stage === opt.key ? 1.5 : 1,
                    },
                  ]}
                >
                  <StageBadge stage={opt.key} size="sm" />
                </Pressable>
              ))}
            </View>
          </View>

          {/* Shoot + Light */}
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
                        styles.chipFull,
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
                        styles.chipFull,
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

          {/* Notes */}
          <View style={styles.formField}>
            <Text style={[styles.label, { color: colors.text }]}>
              Notas generales
            </Text>
            <TextInput
              value={notes}
              onChangeText={setNotes}
              placeholder="Instrucciones, contexto..."
              placeholderTextColor={colors.textTertiary}
              style={[
                styles.textarea,
                {
                  color: colors.text,
                  backgroundColor: colors.surface,
                  borderColor: colors.border,
                },
              ]}
              multiline
              numberOfLines={3}
              textAlignVertical="top"
            />
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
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
  notice: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: Spacing.sm,
    padding: Spacing.md,
    borderRadius: Radius.md,
    borderWidth: 1,
  },
  noticeText: { flex: 1, fontSize: Typography.size.sm, lineHeight: 18 },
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
  textarea: {
    borderWidth: 1,
    borderRadius: Radius.md,
    paddingHorizontal: Spacing.base,
    paddingTop: Spacing.md,
    paddingBottom: Spacing.md,
    fontSize: Typography.size.base,
    minHeight: 96,
  },
  row: { flexDirection: "row", gap: Spacing.md },
  stageGroup: { flexDirection: "row", gap: Spacing.sm },
  stageOption: {
    flex: 1,
    padding: Spacing.sm,
    borderRadius: Radius.md,
    alignItems: "center",
    minHeight: 44,
    justifyContent: "center",
  },
  chipCol: { gap: Spacing.sm },
  chipFull: {
    paddingHorizontal: Spacing.sm,
    paddingVertical: Spacing.sm,
    borderRadius: Radius.md,
    borderWidth: 1,
    alignItems: "center",
    minHeight: 44,
    justifyContent: "center",
  },
  chipLabel: { fontSize: Typography.size.sm, fontWeight: "500" },
});
