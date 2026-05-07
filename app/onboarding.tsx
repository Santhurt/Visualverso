import React, { useState } from "react";
import {
  View,
  Text,
  TextInput,
  Pressable,
  StyleSheet,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { router, Redirect } from "expo-router";
import {
  Colors,
  Spacing,
  Typography,
  StageColors,
  Radius,
} from "@/constants/theme";
import { useColorScheme } from "@/hooks/use-color-scheme";
import { useAppStore } from "@/store/app-store";

const FEATURES = [
  {
    icon: "layers-outline" as const,
    color: StageColors.preproduction.primary,
    bg: StageColors.preproduction.subtle,
    bgDark: StageColors.preproduction.subtleDark,
    title: "Plantillas reutilizables",
    description:
      "Configura una vez, usa siempre. Incluye plantillas VISUAVERSO listas para usar.",
  },
  {
    icon: "calendar-outline" as const,
    color: StageColors.production.primary,
    bg: StageColors.production.subtle,
    bgDark: StageColors.production.subtleDark,
    title: "Calendario de eventos",
    description:
      "Visualiza y gestiona todos tus rodajes con visibilidad del estado de preparación.",
  },
  {
    icon: "checkbox-outline" as const,
    color: StageColors.postproduction.primary,
    bg: StageColors.postproduction.subtle,
    bgDark: StageColors.postproduction.subtleDark,
    title: "Checklist de set",
    description:
      "Verifica cada ítem antes del rodaje. Sin conexión, siempre disponible.",
  },
];

export default function OnboardingScreen() {
  const scheme = useColorScheme() ?? "light";
  const isDark = scheme === "dark";
  const colors = Colors[isDark ? "dark" : "light"];
  const { state, completeOnboarding } = useAppStore();
  const [name, setName] = useState("");
  const [nameError, setNameError] = useState("");

  // All hooks must be declared before any conditional return (Rules of Hooks)
  if (state.hasCompletedOnboarding) {
    return <Redirect href="/(tabs)" />;
  }

  function handleStart() {
    const trimmed = name.trim();
    if (!trimmed) {
      setNameError("Ingresa tu nombre o el del proyecto para continuar.");
      return;
    }
    completeOnboarding(trimmed);
    router.replace("/(tabs)" as never);
  }

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: colors.background }]}>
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
          {/* Hero */}
          <View style={styles.hero}>
            <View
              style={[
                styles.logoContainer,
                { backgroundColor: StageColors.preproduction.subtle },
              ]}
            >
              <Ionicons
                name="videocam"
                size={48}
                color={StageColors.preproduction.primary}
              />
            </View>
            <Text style={[styles.appName, { color: colors.text }]}>
              VisuaSet
            </Text>
            <Text style={[styles.tagline, { color: colors.textSecondary }]}>
              El director configura una vez,{"\n"}el sistema recuerda siempre.
            </Text>
          </View>

          {/* Features */}
          <View style={styles.features}>
            {FEATURES.map((f) => (
              <View
                key={f.title}
                style={[
                  styles.featureRow,
                  {
                    backgroundColor: colors.surface,
                    borderColor: colors.border,
                  },
                ]}
              >
                <View
                  style={[
                    styles.featureIcon,
                    { backgroundColor: isDark ? f.bgDark : f.bg },
                  ]}
                >
                  <Ionicons name={f.icon} size={22} color={f.color} />
                </View>
                <View style={styles.featureText}>
                  <Text style={[styles.featureTitle, { color: colors.text }]}>
                    {f.title}
                  </Text>
                  <Text
                    style={[
                      styles.featureDesc,
                      { color: colors.textSecondary },
                    ]}
                  >
                    {f.description}
                  </Text>
                </View>
              </View>
            ))}
          </View>

          {/* Name input */}
          <View style={styles.inputSection}>
            <Text style={[styles.inputLabel, { color: colors.text }]}>
              ¿Cómo te llamas o cómo se llama tu proyecto?
            </Text>
            <View
              style={[
                styles.inputWrapper,
                {
                  backgroundColor: colors.surface,
                  borderColor: nameError ? colors.error : colors.border,
                },
              ]}
            >
              <Ionicons
                name="person-outline"
                size={18}
                color={colors.textSecondary}
              />
              <TextInput
                value={name}
                onChangeText={(v) => {
                  setName(v);
                  if (nameError) setNameError("");
                }}
                placeholder="ej. Juan Rodríguez / Visuaverso"
                placeholderTextColor={colors.textTertiary}
                style={[styles.input, { color: colors.text }]}
                returnKeyType="done"
                onSubmitEditing={handleStart}
                autoCapitalize="words"
              />
            </View>
            {nameError ? (
              <Text style={[styles.error, { color: colors.error }]}>
                {nameError}
              </Text>
            ) : null}
          </View>

          {/* CTA */}
          <Pressable
            onPress={handleStart}
            style={({ pressed }) => [
              styles.cta,
              { backgroundColor: StageColors.preproduction.primary },
              pressed && { opacity: 0.85, transform: [{ scale: 0.98 }] },
            ]}
          >
            <Text style={styles.ctaLabel}>Comenzar</Text>
            <Ionicons name="arrow-forward" size={20} color="#fff" />
          </Pressable>

          <Text style={[styles.footer, { color: colors.textTertiary }]}>
            Sin cuenta · Sin conexión · Tus datos, solo en tu dispositivo
          </Text>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  kav: { flex: 1 },
  scroll: {
    paddingHorizontal: Spacing.base,
    paddingTop: Spacing["2xl"],
    paddingBottom: Spacing["4xl"],
    gap: Spacing["2xl"],
  },
  hero: {
    alignItems: "center",
    gap: Spacing.md,
  },
  logoContainer: {
    width: 96,
    height: 96,
    borderRadius: Radius.xl,
    alignItems: "center",
    justifyContent: "center",
  },
  appName: {
    fontSize: Typography.size["4xl"],
    fontWeight: Typography.weight.bold,
    letterSpacing: -0.5,
  },
  tagline: {
    fontSize: Typography.size.md,
    textAlign: "center",
    lineHeight: 24,
  },
  features: {
    gap: Spacing.sm,
  },
  featureRow: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: Spacing.md,
    padding: Spacing.base,
    borderRadius: Radius.md,
    borderWidth: 1,
    minHeight: 44,
  },
  featureIcon: {
    width: 44,
    height: 44,
    borderRadius: Radius.sm,
    alignItems: "center",
    justifyContent: "center",
    flexShrink: 0,
  },
  featureText: {
    flex: 1,
    gap: 3,
  },
  featureTitle: {
    fontSize: Typography.size.base,
    fontWeight: Typography.weight.semibold,
  },
  featureDesc: {
    fontSize: Typography.size.sm,
    lineHeight: 18,
  },
  inputSection: {
    gap: Spacing.sm,
  },
  inputLabel: {
    fontSize: Typography.size.base,
    fontWeight: Typography.weight.medium,
  },
  inputWrapper: {
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.sm,
    borderWidth: 1,
    borderRadius: Radius.md,
    paddingHorizontal: Spacing.base,
    paddingVertical: Platform.OS === "ios" ? Spacing.md : 0,
    minHeight: 52,
  },
  input: {
    flex: 1,
    fontSize: Typography.size.md,
  },
  error: {
    fontSize: Typography.size.sm,
  },
  cta: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: Spacing.sm,
    height: 56,
    borderRadius: Radius.lg,
    minHeight: 44,
  },
  ctaLabel: {
    color: "#fff",
    fontSize: Typography.size.lg,
    fontWeight: Typography.weight.semibold,
  },
  footer: {
    textAlign: "center",
    fontSize: Typography.size.xs,
    lineHeight: 18,
  },
});
