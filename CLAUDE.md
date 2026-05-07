# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

```bash
npm install          # install dependencies
npx expo start       # start dev server (opens QR code for Expo Go, Android, iOS, or web)
npm run android      # start with Android emulator
npm run ios          # start with iOS simulator
npm run web          # start with web browser
npm run lint         # run ESLint via expo lint
npm run reset-project  # move starter code to app-example/ and create blank app/
```

There is no test runner configured yet.

## Architecture

This is an **Expo (React Native)** app using **expo-router** for file-based routing with TypeScript strict mode enabled.

**Path alias:** `@/` maps to the project root (e.g. `@/components/themed-text`).

**Routing (`app/`):** expo-router uses the file system for navigation. `_layout.tsx` at any level defines the navigator wrapping its siblings. The root layout sets up a `Stack` with a `(tabs)` group as the anchor and a `modal` screen. Route groups like `(tabs)` create navigators without adding to the URL path.

**Theming:** The app supports light/dark mode automatically via `useColorScheme`. Color values live in `constants/theme.ts` (`Colors` + `Fonts`). The `useThemeColor` hook (`hooks/use-theme-color.ts`) resolves the correct color for the current scheme. Themed primitives (`ThemedText`, `ThemedView`) wrap React Native components with this hook so screens don't need to handle theming directly.

**New Architecture:** `newArchEnabled: true` in `app.json` — the app runs on React Native's new architecture (JSI/Fabric). `react-native-reanimated` and `react-native-worklets` are included accordingly.

**Experiments enabled:** `typedRoutes` (typed `href` props via expo-router) and `reactCompiler` (React 19 compiler).

**Platform-specific files:** Use `.ios.tsx` / `.web.ts` suffixes for platform overrides (example: `hooks/use-color-scheme.web.ts`, `components/ui/icon-symbol.ios.tsx`).
