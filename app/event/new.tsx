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
import { StageBadge } from "@/components/ui/stage-badge";
import {
  Stage,
  ShootType,
  LightCondition,
  Template,
  ChecklistCategory,
  ChecklistItem,
  ProductionEvent,
} from "@/types";

function generateId() {
  return Math.random().toString(36).slice(2) + Date.now().toString(36);
}

function getTodayString() {
  return new Date().toISOString().split("T")[0];
}

type Step = "details" | "template";

const STAGE_OPTIONS: { key: Stage; label: string; desc: string }[] = [
  {
    key: "preproduction",
    label: "Preproducción",
    desc: "Planeación y preparación",
  },
  { key: "production", label: "Producción", desc: "Rodaje activo" },
  { key: "postproduction", label: "Postproducción", desc: "Edición y entrega" },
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

export default function NewEventScreen() {
  const scheme = useColorScheme() ?? "light";
  const isDark = scheme === "dark";
  const colors = Colors[isDark ? "dark" : "light"];
  const { state, addEvent } = useAppStore();

  const [step, setStep] = useState<Step>("details");
  const [name, setName] = useState("");
  const [date, setDate] = useState(getTodayString());
  const [time, setTime] = useState("");
  const [location, setLocation] = useState("");
  const [stage, setStage] = useState<Stage>("preproduction");
  const [shootType, setShootType] = useState<ShootType>("interior");
  const [lightCond, setLightCond] = useState<LightCondition>("controlled");
  const [notes, setNotes] = useState("");
  const [selectedTemplate, setSelectedTemplate] = useState<Template | null>(
    null,
  );
  const [nameError, setNameError] = useState("");

  const visibleTemplates = state.templates.filter((t) => !t.isHidden);

  function validateDetails() {
    if (!name.trim()) {
      setNameError("El nombre del evento es obligatorio.");
      return false;
    }
    return true;
  }

  function handleNextStep() {
    if (!validateDetails()) return;
    setStep("template");
  }

  function handleCreate() {
    if (!selectedTemplate) {
      Alert.alert(
        "Plantilla requerida",
        "Selecciona una plantilla para continuar.",
      );
      return;
    }
    if (!validateDetails()) {
      setStep("details");
      return;
    }

    // Build checklist from template
    const checklist: ChecklistCategory[] = selectedTemplate.categories.map(
      (cat) => ({
        id: generateId(),
        eventId: "",
        name: cat.name,
        order: cat.order,
        items: cat.items.map(
          (item) =>
            ({
              id: generateId(),
              checklistCategoryId: "",
              name: item.name,
              status: item.defaultActive ? "pending" : "not_applicable",
              note: null,
              order: item.order,
            }) satisfies ChecklistItem,
        ),
      }),
    );

    const eventId = generateId();
    const event: ProductionEvent = {
      id: eventId,
      name: name.trim(),
      startDate: date,
      startTime: time.trim() || null,
      endDate: null,
      location: location.trim() || null,
      shootType,
      lightCondition: lightCond,
      stage,
      templateId: selectedTemplate.id,
      notes: notes.trim() || null,
      checklist,
      createdAt: Date.now(),
      updatedAt: Date.now(),
    };

    addEvent(event);
    router.replace(`/event/${eventId}` as never);
  }

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: colors.background }]}>
      {/* Header */}
      <View style={[styles.header, { borderBottomColor: colors.border }]}>
        <Pressable
          onPress={() =>
            step === "template" ? setStep("details") : router.back()
          }
          hitSlop={8}
          style={styles.backBtn}
        >
          <Ionicons
            name={step === "template" ? "arrow-back" : "close"}
            size={24}
            color={colors.text}
          />
        </Pressable>
        <View style={styles.headerCenter}>
          <Text style={[styles.headerTitle, { color: colors.text }]}>
            Nuevo evento
          </Text>
          <Text style={[styles.headerStep, { color: colors.textTertiary }]}>
            Paso {step === "details" ? "1" : "2"} de 2
          </Text>
        </View>
        {step === "template" ? (
          <Pressable
            onPress={handleCreate}
            style={({ pressed }) => [
              styles.createBtn,
              { backgroundColor: StageColors.preproduction.primary },
              pressed && { opacity: 0.85 },
            ]}
          >
            <Text style={styles.createBtnLabel}>Crear</Text>
          </Pressable>
        ) : (
          <View style={{ width: 48 }} />
        )}
      </View>

      {/* Step indicator */}
      <View style={[styles.stepBar, { backgroundColor: colors.border }]}>
        <View
          style={[
            styles.stepFill,
            {
              width: step === "details" ? "50%" : "100%",
              backgroundColor: StageColors.preproduction.primary,
            },
          ]}
        />
      </View>

      <KeyboardAvoidingView
        style={styles.kav}
        behavior={Platform.OS === "ios" ? "padding" : undefined}
      >
        {step === "details" ? (
          <DetailsStep
            name={name}
            setName={setName}
            nameError={nameError}
            setNameError={setNameError}
            date={date}
            setDate={setDate}
            time={time}
            setTime={setTime}
            location={location}
            setLocation={setLocation}
            stage={stage}
            setStage={setStage}
            shootType={shootType}
            setShootType={setShootType}
            lightCond={lightCond}
            setLightCond={setLightCond}
            notes={notes}
            setNotes={setNotes}
            onNext={handleNextStep}
            isDark={isDark}
            colors={colors}
          />
        ) : (
          <TemplateStep
            templates={visibleTemplates}
            selectedTemplate={selectedTemplate}
            onSelect={setSelectedTemplate}
            isDark={isDark}
            colors={colors}
          />
        )}
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

function DetailsStep({
  name,
  setName,
  nameError,
  setNameError,
  date,
  setDate,
  time,
  setTime,
  location,
  setLocation,
  stage,
  setStage,
  shootType,
  setShootType,
  lightCond,
  setLightCond,
  notes,
  setNotes,
  onNext,
  isDark,
  colors,
}: any) {
  return (
    <ScrollView
      contentContainerStyle={styles.scroll}
      keyboardShouldPersistTaps="handled"
      showsVerticalScrollIndicator={false}
    >
      {/* Name */}
      <FormField label="Nombre del evento *" error={nameError}>
        <TextInput
          value={name}
          onChangeText={(v) => {
            setName(v);
            if (nameError) setNameError("");
          }}
          placeholder="ej. Entrevista corporativa"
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
      </FormField>

      {/* Date and time */}
      <View style={styles.row}>
        <View style={{ flex: 2 }}>
          <FormField label="Fecha *">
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
          </FormField>
        </View>
        <View style={{ flex: 1 }}>
          <FormField label="Hora">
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
          </FormField>
        </View>
      </View>

      {/* Location */}
      <FormField label="Locación">
        <TextInput
          value={location}
          onChangeText={setLocation}
          placeholder="ej. Estudio Central, Parque Norte"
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
      </FormField>

      {/* Stage */}
      <FormField label="Etapa VISUAVERSO">
        <View style={styles.optionGroup}>
          {STAGE_OPTIONS.map((opt) => (
            <Pressable
              key={opt.key}
              onPress={() => setStage(opt.key)}
              style={[
                styles.optionCard,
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
              <Text
                style={[styles.optionDesc, { color: colors.textSecondary }]}
              >
                {opt.desc}
              </Text>
            </Pressable>
          ))}
        </View>
      </FormField>

      {/* Shoot type */}
      <FormField label="Tipo de rodaje">
        <View style={styles.chipGroup}>
          {SHOOT_OPTIONS.map((opt) => (
            <Pressable
              key={opt.key}
              onPress={() => setShootType(opt.key)}
              style={[
                styles.chip,
                {
                  backgroundColor:
                    shootType === opt.key ? colors.primary : colors.surface,
                  borderColor:
                    shootType === opt.key ? colors.primary : colors.border,
                },
              ]}
            >
              <Ionicons
                name={opt.icon as any}
                size={14}
                color={shootType === opt.key ? "#fff" : colors.textSecondary}
              />
              <Text
                style={[
                  styles.chipLabel,
                  { color: shootType === opt.key ? "#fff" : colors.text },
                ]}
              >
                {opt.label}
              </Text>
            </Pressable>
          ))}
        </View>
      </FormField>

      {/* Light condition */}
      <FormField label="Condición de luz">
        <View style={styles.chipGroup}>
          {LIGHT_OPTIONS.map((opt) => (
            <Pressable
              key={opt.key}
              onPress={() => setLightCond(opt.key)}
              style={[
                styles.chip,
                {
                  backgroundColor:
                    lightCond === opt.key ? colors.primary : colors.surface,
                  borderColor:
                    lightCond === opt.key ? colors.primary : colors.border,
                },
              ]}
            >
              <Ionicons
                name={opt.icon as any}
                size={14}
                color={lightCond === opt.key ? "#fff" : colors.textSecondary}
              />
              <Text
                style={[
                  styles.chipLabel,
                  { color: lightCond === opt.key ? "#fff" : colors.text },
                ]}
              >
                {opt.label}
              </Text>
            </Pressable>
          ))}
        </View>
      </FormField>

      {/* Notes */}
      <FormField label="Notas generales">
        <TextInput
          value={notes}
          onChangeText={setNotes}
          placeholder="Instrucciones, contexto, referencias..."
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
      </FormField>

      {/* Next */}
      <Pressable
        onPress={onNext}
        style={({ pressed }) => [
          styles.nextBtn,
          { backgroundColor: StageColors.preproduction.primary },
          pressed && { opacity: 0.85, transform: [{ scale: 0.98 }] },
        ]}
      >
        <Text style={styles.nextBtnLabel}>Seleccionar plantilla</Text>
        <Ionicons name="arrow-forward" size={20} color="#fff" />
      </Pressable>
    </ScrollView>
  );
}

function TemplateStep({
  templates,
  selectedTemplate,
  onSelect,
  isDark,
  colors,
}: any) {
  return (
    <ScrollView
      contentContainerStyle={styles.scroll}
      showsVerticalScrollIndicator={false}
    >
      <Text style={[styles.templateHint, { color: colors.textSecondary }]}>
        Selecciona la plantilla que se usará para generar el checklist de este
        evento.
      </Text>
      {templates.map((t: Template) => (
        <TemplateCard
          key={t.id}
          template={t}
          selectable
          selected={selectedTemplate?.id === t.id}
          onSelect={onSelect}
        />
      ))}
    </ScrollView>
  );
}

function FormField({
  label,
  error,
  children,
}: {
  label: string;
  error?: string;
  children: React.ReactNode;
}) {
  const scheme = useColorScheme() ?? "light";
  const isDark = scheme === "dark";
  const colors = Colors[isDark ? "dark" : "light"];
  return (
    <View style={styles.formField}>
      <Text style={[styles.label, { color: colors.text }]}>{label}</Text>
      {children}
      {error ? (
        <Text style={[styles.error, { color: colors.error }]}>{error}</Text>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  header: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: Spacing.base,
    paddingVertical: Spacing.md,
    borderBottomWidth: StyleSheet.hairlineWidth,
    gap: Spacing.sm,
  },
  backBtn: {
    width: 44,
    height: 44,
    alignItems: "center",
    justifyContent: "center",
  },
  headerCenter: { flex: 1, alignItems: "center" },
  headerTitle: {
    fontSize: Typography.size.md,
    fontWeight: Typography.weight.semibold,
  },
  headerStep: { fontSize: Typography.size.xs },
  createBtn: {
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    borderRadius: Radius.md,
    minHeight: 44,
    justifyContent: "center",
  },
  createBtnLabel: {
    color: "#fff",
    fontWeight: "600",
    fontSize: Typography.size.base,
  },
  stepBar: { height: 3 },
  stepFill: { height: 3 },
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
  optionGroup: { gap: Spacing.sm },
  optionCard: {
    padding: Spacing.base,
    borderRadius: Radius.md,
    gap: 4,
    minHeight: 44,
  },
  optionDesc: { fontSize: Typography.size.sm },
  chipGroup: { flexDirection: "row", flexWrap: "wrap", gap: Spacing.sm },
  chip: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    borderRadius: Radius.full,
    borderWidth: 1,
    minHeight: 44,
  },
  chipLabel: { fontSize: Typography.size.sm, fontWeight: "500" },
  nextBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: Spacing.sm,
    height: 56,
    borderRadius: Radius.lg,
    minHeight: 44,
    marginTop: Spacing.sm,
  },
  nextBtnLabel: {
    color: "#fff",
    fontSize: Typography.size.lg,
    fontWeight: Typography.weight.semibold,
  },
  templateHint: { fontSize: Typography.size.sm, lineHeight: 20 },
});
