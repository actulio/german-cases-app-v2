# Expo SDK 52 → 58 upgrade — brief

Researched 2026-12-09 (release notes SDK 53–58, Reanimated 4 / MMKV 4 / expo-router 58 migration guides,
npm peer dependencies). Personal app: lean process, no multi-agent reviews, light tests.

## Goal

Upgrade from SDK 52 straight to **SDK 58** (one jump, not version by version), keep every feature working,
and keep the saved progress and stats. Fixes the Android "not 16 KB page-size compatible" warning.
Work on a branch (e.g. `chore/expo-sdk-58`); merge only when the author says so.

## Target versions (from expo@58.1.2 bundledNativeModules)

expo 58.1.2 · react-native 0.88.2 · react 19.3.0 · react-native-reanimated 4.7.1 +
react-native-worklets 0.13.0 (new, required) · expo-router ~58.0.35 · react-native-safe-area-context ~5.11.1 ·
react-native-screens ~4.31.0 · react-native-svg 15.16.0 · jest-expo ~58.0.16 · TypeScript 6 (pulled in by
`expo install --fix`). Node 24.13 on this machine is fine (SDK 58 needs ≥ 24.3 on the 24 line).

Steps: `npx expo install expo@^58` then `npx expo install --fix`, then fix what breaks.

## Code changes known in advance

1. `babel.config.js`: `'react-native-reanimated/plugin'` → `'react-native-worklets/plugin'`.
2. MMKV 3 → 4 (or replace it if simpler): add `react-native-nitro-modules`; in `lib/storage.ts`
   `new MMKV()` → `createMMKV()`, `.delete(key)` → `.remove(key)`.
   **Must verify existing saved data survives**: note the streaks/stats on the emulator before upgrading and
   check they are still there after.
3. `providers/ThemeProvider.tsx`: `StatusBar` `backgroundColor` / `translucent` are no-ops now (edge-to-edge is
   mandatory since SDK 54, props deprecated in SDK 55). Remove them; the app draws under the status bar, so
   check every screen keeps its top inset (tabs use safe-area-context `SafeAreaView edges={['top']}`,
   practice uses `useSafeAreaInsets`, Theme/Reset use the native stack header).
4. `app.json`: remove `newArchEnabled` (option removed in SDK 55; new architecture is the only one).
5. Reanimated 4: `withSpring` defaults and `duration` meaning changed. ~10 spring usages (damping/stiffness
   configs) in `components/` and `app/`: re-check the feel by eye. Layout animations used (FadeIn/Out,
   SlideIn/Out, ZoomIn, LinearTransition) still exist.

Not affecting this app: expo-router 58 removals (`freezeOnBlur`, screen `redirect`, `initialParams`).
iOS 26 makes Stack headers transparent (Liquid Glass) by default — iOS only; Android unchanged.

## Libraries outside Expo — OK to update or replace

- **NativeWind 4.2.7** (latest; v5 is still RC): its notes say it supports the SDK 57 toolchain and
  Reanimated 4; SDK 58 (released a month later) is not mentioned. **Check this first.** If it breaks and can't be
  fixed quickly, fall back to **SDK 57** (also fixes the 16 KB warning) or replace the library.
- **lucide-react-native** 0.479 → 1.x: peer `react-native-svg ^15` fits. Icon names may change; `tsc` catches it.
- **MMKV**: see above.

## Not fixed by the upgrade

The light flash at startup in Dark mode: Android's native splash follows the phone's theme, not the app's.
Separate small fix: same splash background in both modes (e.g. the brand purple) in `app.json`.

## Done means

`npx tsc --noEmit`, `npx eslint .` and `npx jest` clean; fresh dev build
(`JAVA_HOME="/Applications/Android Studio.app/Contents/jbr/Contents/Home" ANDROID_HOME=$HOME/Library/Android/sdk
CI=1 npx expo run:android --device Pixel_10_Pro --no-bundler`, Metro `npx expo start --dev-client --port 8081`);
on the emulator: all four drills, result sheet + glow, Learn, Stats, Settings/Reset, light and dark, status bar
area, no 16 KB warning, saved progress kept.
