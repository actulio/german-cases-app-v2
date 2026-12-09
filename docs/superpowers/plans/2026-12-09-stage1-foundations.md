# Stage 1 — Foundations Implementation Plan

> Personal app: executed inline (no subagents, no review loops). Steps use `- [ ]` for tracking.

**Goal:** Remove the login, move progress to Zustand `persist` (with migration of old streaks), add all grammar
data + question generators with light tests, fix palette contrast, and persist theme with a System option.

**Architecture:** Grammar data and generators are pure TS in `constants/drills/` (no React), so they're testable
and later consumed by the generic practice screen (Stage 2). Progress lives in one persisted Zustand store keyed
by `DrillId`. Theme preference lives in a small persisted settings store applied via NativeWind's `colorScheme`.

**Tech stack:** Expo SDK 52, expo-router 4, Zustand 5 (`persist`, `createJSONStorage`), MMKV (AsyncStorage in
Expo Go), NativeWind 4, jest-expo.

**Spec:** `docs/superpowers/specs/2026-12-09-adjectives-pronouns-stats-design.md`

## Global constraints

- Max 6 options per gap; correct answer always among them; no duplicate options.
- Every grammar form must be standard German (see spec Anti-goals).
- Keep the old `/articles/[id]` screen working until Stage 2 replaces it (map `definite`/`indefinite` → `articles`).
- Tests: only `__tests__/drills.test.ts` and `__tests__/progress-migration.test.ts`.

## Review focus

- Old installs: legacy keys `definite.*` / `indefinite.*` with `current` > 0 → `articles` keeps `max(definite.max, indefinite.max)`, current resets to 0; legacy keys removed after migration.
- Fresh install (no legacy keys, no persisted state) → all drills `{0,0}`, no crash.
- Expo Go (AsyncStorage path) still works.
- `sie`/`Sie`, `ihr` (pronoun) vs `ihr` (possessive stem): options never contain the same string twice.
- `euer` drops the e (`eure`, `euren`, `eurem`, `eurer`, `eures`), bare form stays `euer`.

---

### Task 1: Remove login (keep a record)

**Files:** delete `lib/appwrite.ts`, `context/authContext.tsx`, `hooks/useAppwrite.ts`, `app/signIn.tsx`,
`constants/images.ts` + its assets if only signIn used them; modify `app/_layout.tsx`, `app/(root)/_layout.tsx`,
`app/(root)/(tabs)/profile/index.tsx`, `package.json`, `README.md`; create `docs/appwrite-auth.md`.

- [ ] `npm install`; `git tag appwrite-auth` on current HEAD (code still has auth).
- [ ] Write `docs/appwrite-auth.md` (what / why it existed / why removed / how to restore: `git checkout appwrite-auth -- <files>` + `EXPO_PUBLIC_APPWRITE_ENDPOINT`, `EXPO_PUBLIC_APPWRITE_PROJECT_ID`, Google OAuth provider in Appwrite console, platform id `com.tcaldas-gavb.gcav2`). Link from README; update README text (no login).
- [ ] Remove auth provider/redirect; Profile drops avatar, name, logout (other dead controls handled in Stage 4).
- [ ] `npm uninstall react-native-appwrite` (+ `react-native-url-polyfill` if unused).
- [ ] `npx tsc --noEmit` clean → commit.

### Task 2: Progress store with persist + migration

**Files:** create `constants/drills/types.ts` (DrillId), modify `lib/storage.ts`, `store/practice.tsx`,
`constants/storage.ts`, `app/_layout.tsx`, `components/shared/ProgressHeader.tsx`, `app/(root)/(tabs)/index.tsx`,
`app/(root)/(exercises)/articles/[id].tsx`, `app/(root)/(tabs)/profile/reset.tsx`; test
`__tests__/progress-migration.test.ts`.

**Interfaces (produced):**
- `type DrillId = 'articles' | 'adjectives' | 'pronouns' | 'phrases'`; `DRILL_IDS: readonly DrillId[]`.
- `type Progress = Record<DrillId, { current: number; max: number }>`; `emptyProgress(): Progress`.
- `legacyToProgress(get: (key: string) => string | null): Progress | null` — null when no legacy key exists.
- `kvStorage: StateStorage` (MMKV or AsyncStorage) in `lib/storage.ts`.
- Store actions: `increment(id: DrillId)`, `restart(id)`, `reset(id)`; state `progress`; `usePracticeStore.persist.hasHydrated()`.

- [ ] Test: legacy `{definite.max:'7', indefinite.max:'12', definite.current:'3'}` → `articles {current:0,max:12}`, others `{0,0}`; no keys → `null`; garbage values → treated as 0.
- [ ] Implement; store uses `persist(name 'practice', version 1, storage createJSONStorage(() => kvStorage))`. Migration in a wrapping storage: when `practice` key is absent, build from `legacyToProgress`, then delete legacy keys.
- [ ] Root layout: `SplashScreen.preventAutoHideAsync()` at module scope; hide only when fonts loaded **and** store hydrated (fixes Home flashing 0/"Start").
- [ ] Old article screen/header/home/reset map `definite|indefinite` → `articles`. Reset screen: one entry per DrillId.
- [ ] Tests + tsc pass → commit.

### Task 3: Grammar data + question generators

**Files:** create `constants/drills/{types,articles,adjectives,pronouns,phrases,shared}.ts`, `constants/drills/index.ts`;
delete `constants/articles.ts` after moving its exports; test `__tests__/drills.test.ts`.

**Interfaces (produced, consumed by Stage 2/3):**
```ts
type Gap = { options: string[]; answer: string };
type Question = {
  drill: DrillId; title: string; subtitle: string; label: string;
  template?: string[];   // phrases: text segments; segments.length === gaps.length + 1
  gaps: Gap[]; explanation: string;
  stat: { case: CaseOption; gender?: GenderOption; variant: string; key: string };
};
generateQuestion(drill: DrillId, rng?: () => number): Question
// tables (for Learn tab):
DEFINITE, INDEFINITE: Record<CaseOption, Record<GenderOption, string>>
ADJ_ENDINGS: Record<'weak'|'mixed'|'strong', Record<CaseOption, Record<GenderOption, Ending>>>
PERSONAL: { nom: string; acc: string; dat: string; gloss: string }[]
POSSESSIVE_STEMS: { base: string; stem: string; owner: string }[]
```
Rules: articles → variant `der-word`/`ein-word`, 6 options from matching set; adjectives → 5 endings; personal →
acc/dat only, options = that person's nom/acc/dat + fill to 6 from others; possessive → the stem's 6 forms;
phrases → article type der/ein/none, case frames (nom `___ ist/sind hier.`, acc `Ich sehe ___.`, dat `mit ___`,
gen `wegen ___`), no-article only with plural or mass nouns, dative plural noun +n, genitive m/n noun -(e)s, no
weak (n-declension) nouns, ein-word plural = kein-.

- [ ] Tests: for every drill × 300 seeded draws: answer ∈ options, options ≤ 6, unique, template length matches.
  Spot-checks: `INDEFINITE.accusative.neuter === 'ein'`; mixed dative feminine `-en`; strong dative masculine `-em`;
  strong genitive masculine `-en`; weak nominative neuter `-e`; `euer` accusative masculine → `euren`; `ich` dative → `mir`.
- [ ] Implement data + generators + explanations.
- [ ] Old article screen consumes `DEFINITE`/`INDEFINITE` from the new module.
- [ ] Tests + tsc pass → commit.

### Task 4: Palette contrast + theme preference

**Files:** modify `utils/color-theme.ts`, `components/shared/BottomSheet.tsx`, `components/articles/ArticleCard.tsx`,
`app/(root)/(tabs)/profile/theme.tsx`, `providers/ThemeProvider.tsx`; create `store/settings.ts`.

**Interfaces:** `useSettingsStore` with `theme: 'light'|'dark'|'system'`, `setTheme(t)`; persisted (`name 'settings'`).

- [ ] Normalize scales (300 light → 700 dark in both themes); dark `error-300` no longer near-black.
- [ ] Contrast script (scratch, not committed) checks every text/bg pair used: ≥ 4.5 normal text, ≥ 3 for ≥ 24px bold.
- [ ] Theme screen: Light / Dark / System segmented control; ThemeProvider applies stored preference on launch
  (`colorScheme.set(...)`).
- [ ] tsc + lint → commit.

### Task 5: Verify on emulator

- [ ] `npx jest`, `npx tsc --noEmit`, `npx expo lint` clean.
- [ ] Dev build on Android emulator: app opens straight to Home, article drill works and saves streak across reload,
  theme persists across reload incl. System, no login screen anywhere.
