import { Platform } from "react-native";

// ─── VISUAVERSO Stage Colors ─────────────────────────────────────────────────
export const StageColors = {
  preproduction: {
    primary: "#7F77DD",
    light: "#A09AE8",
    dark: "#5F58B8",
    subtle: "#F0EFFB",
    subtleDark: "#1E1C3A",
    text: "#4A44A0",
    textDark: "#B0AAEE",
  },
  production: {
    primary: "#1D9E75",
    light: "#34BB8E",
    dark: "#14785A",
    subtle: "#E8F7F3",
    subtleDark: "#0D2820",
    text: "#0F6B4F",
    textDark: "#5ECFAB",
  },
  postproduction: {
    primary: "#BA7517",
    light: "#D4902E",
    dark: "#8C570F",
    subtle: "#FBF2E3",
    subtleDark: "#2E1D05",
    text: "#7D4E0F",
    textDark: "#E8A84A",
  },
} as const;

// ─── Item Status Colors ───────────────────────────────────────────────────────
export const StatusColors = {
  verified: "#1D9E75",
  pending: "#687076",
  notApplicable: "#BA7517",
  verifiedBg: "#E8F7F3",
  pendingBg: "#F4F4F8",
  notApplicableBg: "#FBF2E3",
} as const;

// ─── Palette ──────────────────────────────────────────────────────────────────
export type AppColors = {
  background: string;
  surface: string;
  surfaceElevated: string;
  surfaceOverlay: string;
  text: string;
  textSecondary: string;
  textTertiary: string;
  textInverse: string;
  border: string;
  borderStrong: string;
  primary: string;
  primaryLight: string;
  tint: string;
  tabIconDefault: string;
  tabIconSelected: string;
  icon: string;
  success: string;
  warning: string;
  error: string;
  info: string;
};

export const Colors: { light: AppColors; dark: AppColors } = {
  light: {
    // Backgrounds
    background: "#F4F4F8",
    surface: "#FFFFFF",
    surfaceElevated: "#FFFFFF",
    surfaceOverlay: "rgba(0,0,0,0.40)",
    // Text
    text: "#11181C",
    textSecondary: "#687076",
    textTertiary: "#9BA1A6",
    textInverse: "#FFFFFF",
    // Borders
    border: "#E4E4EC",
    borderStrong: "#C8C8D8",
    // Brand
    primary: "#7F77DD",
    primaryLight: "#A09AE8",
    // Tint (tabs / actions)
    tint: "#7F77DD",
    tabIconDefault: "#9BA1A6",
    tabIconSelected: "#7F77DD",
    // Icons
    icon: "#687076",
    // Status
    success: "#1D9E75",
    warning: "#BA7517",
    error: "#E53E3E",
    info: "#3182CE",
  },
  dark: {
    // Backgrounds
    background: "#0E0E14",
    surface: "#1A1A24",
    surfaceElevated: "#22222E",
    surfaceOverlay: "rgba(0,0,0,0.65)",
    // Text
    text: "#ECEDEE",
    textSecondary: "#9BA1A6",
    textTertiary: "#687076",
    textInverse: "#11181C",
    // Borders
    border: "#2A2A38",
    borderStrong: "#3A3A4A",
    // Brand
    primary: "#A09AE8",
    primaryLight: "#C4C0F2",
    // Tint
    tint: "#A09AE8",
    tabIconDefault: "#687076",
    tabIconSelected: "#A09AE8",
    // Icons
    icon: "#9BA1A6",
    // Status
    success: "#34BB8E",
    warning: "#D4902E",
    error: "#FC8181",
    info: "#63B3ED",
  },
} as const;

// ─── Spacing Scale ────────────────────────────────────────────────────────────
export const Spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  base: 16,
  lg: 20,
  xl: 24,
  "2xl": 32,
  "3xl": 40,
  "4xl": 48,
  "5xl": 64,
} as const;

// ─── Border Radius ────────────────────────────────────────────────────────────
export const Radius = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  full: 999,
} as const;

// ─── Typography ───────────────────────────────────────────────────────────────
export const Typography = {
  // Sizes
  size: {
    xs: 11,
    sm: 13,
    base: 15,
    md: 16,
    lg: 18,
    xl: 20,
    "2xl": 24,
    "3xl": 28,
    "4xl": 32,
  },
  // Weights
  weight: {
    regular: "400" as const,
    medium: "500" as const,
    semibold: "600" as const,
    bold: "700" as const,
  },
  // Line heights
  lineHeight: {
    tight: 1.2,
    normal: 1.4,
    relaxed: 1.6,
  },
} as const;

// ─── Shadows ──────────────────────────────────────────────────────────────────
export const Shadows = {
  sm: Platform.select({
    ios: {
      shadowColor: "#000",
      shadowOffset: { width: 0, height: 1 },
      shadowOpacity: 0.06,
      shadowRadius: 3,
    },
    android: { elevation: 2 },
    default: {},
  }),
  md: Platform.select({
    ios: {
      shadowColor: "#000",
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 0.08,
      shadowRadius: 8,
    },
    android: { elevation: 4 },
    default: {},
  }),
  lg: Platform.select({
    ios: {
      shadowColor: "#000",
      shadowOffset: { width: 0, height: 4 },
      shadowOpacity: 0.12,
      shadowRadius: 16,
    },
    android: { elevation: 8 },
    default: {},
  }),
} as const;

export const Fonts = Platform.select({
  ios: {
    sans: "system-ui",
    serif: "ui-serif",
    rounded: "ui-rounded",
    mono: "ui-monospace",
  },
  default: {
    sans: "normal",
    serif: "serif",
    rounded: "normal",
    mono: "monospace",
  },
});

// ─── Stage display helpers ────────────────────────────────────────────────────
export type StageKey = keyof typeof StageColors;

export const StageLabels: Record<StageKey, string> = {
  preproduction: "Preproducción",
  production: "Producción",
  postproduction: "Postproducción",
};
