# Adjectives, pronouns, phrases, stats — design

Date: 2026-12-09 · Branch: `feat/adjectives-pronouns-stats`

## Intent

The app exists so the author can drill German case forms until they are automatic. Today it only covers
definite/indefinite articles. This round adds adjective endings and pronouns, a mixed "phrases" drill that
puts forms together the way they appear in real speech, explanations for wrong answers, a reference (Learn)
tab, a stats screen that shows weak spots, and removes a login that protects nothing.

## Goals

- Drill **adjective endings** and **pronouns** in the same card + options format as articles.
- A **Phrases** drill that builds a real fragment step by step (article, then ending).
- Every answer teaches: wrong answers show the **rule**, not only the correct form.
- See where you're weak: **Stats** tab with accuracy per drill, per case × gender, over time, worst forms.
- **Learn** tab with the reference tables for every drill.
- Open straight into the drills: **no login**.
- Haptics on right/wrong; smoother card/screen transitions.

## Non-goals

- Adaptive card selection / spaced repetition (cards stay random; stats are observational only).
- Portuguese UI (app stays English).
- Cloud sync of progress.

## Anti-goals

- Wrong grammar data. Every table is checked against standard declension tables; a drill that teaches a wrong
  form is worse than no drill (the existing `indefinite.accusative.neuter = 'eines'` bug is the cautionary tale).
- Option grids so large they become a scanning exercise: max 6 options per gap.
- Losing the author's existing best streaks in the merge.

## Decisions (made with the author)

1. **Four drills on Home**, each card carrying a small **label** saying which variant it is:
   - **Articles** — definite + indefinite merged. Label `der-word` / `ein-word`. Options: 6 drawn from the
     matching set (correct + 5 distractors).
   - **Adjective endings** — label `after der` / `after ein` / `no article`. Options: `-e -en -em -er -es`.
   - **Pronouns** — personal + possessive merged. Label `Personal` / `Possessive`.
     Personal: card "ich · Dative" → `mir` (accusative + dative only; genitive *meiner* skipped as archaic).
     Possessive: card "mein · Dative · Masculine" → `meinem` (options: 6 forms of that stem).
   - **Phrases** — e.g. `mit ___ alt___ Mann` (case shown on card). Two gaps answered in order: article, then
     ending. No-article variant has one gap (the ending).
2. **Approach A**: one generic quiz screen; each drill is a *question generator*.
3. Explanations on wrong answers (and visible on right ones too, collapsed/secondary).
4. Learn tab = reference tables. Stats = new bottom tab.
5. Haptics on submit.
6. Remove Appwrite login, but document why/how it was used.

## Approaches considered

| | Approach | Trade-off | Verdict |
|---|---|---|---|
| A | One shared quiz screen; drills are generators returning `{title, subtitle, label, gaps[], explanation}` | Moderate refactor of article screen + store; new drills = data + generator | **Chosen** |
| B | Copy the article screen per drill | Fastest first drill; 4 drifting copies, phrases still need custom 2-step logic | Rejected |
| C | Like A but phrases have one gap (`dem alten` as one option) | Simpler UI; recognition instead of construction — works against why phrases exist | Rejected |

## Design

### Question model

```ts
type Gap = { options: string[]; answer: string };          // options shuffled, ≤ 6
type Question = {
  drill: DrillId;                       // 'articles' | 'adjectives' | 'pronouns' | 'phrases'
  title: string;                        // e.g. 'Dative'
  subtitle: string;                     // e.g. 'Feminine' or 'ich'
  label: string;                        // e.g. 'after ein'
  template?: string[];                  // phrases only: text segments around gaps
  gaps: Gap[];                          // 1 for single-form drills, 1–2 for phrases
  explanation: string;                  // the rule, e.g. "after ein, masc. nominative → -er: ein shows no gender, so the adjective does"
  stat: { case: CaseOption; gender?: GenderOption; variant: string; key: string }; // for analytics
};
```

Generators live in `constants/drills/*` (pure functions, data tables next to them), unit-testable.

### Data (to be verified in tests against known forms)

- Articles: existing table, **fix acc. neuter indefinite → `ein`**. Plural ein-word uses `kein-` (as today).
- Adjective endings: weak (after der), mixed (after ein/kein), strong (no article), 4 cases × 4 genders.
- Personal pronouns: ich, du, er, sie, es, wir, ihr, sie (pl), Sie × acc/dat.
- Possessives: mein, dein, sein, ihr, unser, euer, Ihr × 4 cases × 4 genders with ein-endings
  (`euer` drops the e: `eure`, `euren`, …).
- Phrases: ~30 common nouns (gender + plural form), ~15 adjectives, a case frame per case
  (nom: `___ ist hier`, acc: `Ich sehe ___`, dat: `mit ___`, gen: `wegen ___`). Article type random among
  der / ein / none; for none the only gap is the ending (and singular-feminine/plural/mass-noun constraints
  respected so phrases stay grammatical, e.g. no "mit alt___ Mann").

### Screens

- **Home**: 4 drills (Articles, Adjective endings, Pronouns, Phrases) with streak bar.
- **Practice** `/practice/[drill]`: replaces `/articles/[id]`. Card (title/subtitle/label, phrase with
  filled/pending gaps), options grid for the current gap, Continue button, bottom sheet with correct answer
  + explanation. Animations: card slides/fades between questions, gap fills animate, grid options re-layout.
- **Learn** tab: segmented selector (Articles / Adjectives / Pronouns) showing the tables (reuse Accordion).
- **Stats** tab (new): totals (answers, accuracy, best streak per drill); accuracy per drill bars; case ×
  gender heatmap per drill; accuracy by day line (react-native-svg, already installed); 5 worst forms
  with correct answer. Empty state before any answers.
- **Profile**: no avatar/name/logout; keeps Theme and Reset progress (reset also offers clearing stats).

### Storage

- Progress keys per drill: `articles|adjectives|pronouns|phrases` `.current/.max`.
- **Migration** on first launch: `articles.max = max(definite.max, indefinite.max)`; old keys deleted.
- Attempts: one key `attempts`, JSON array of `{d, k, c, g, v, ok, t}` capped at the last 5,000.
- Storage wrapper's `storageGet` currently returns the raw MMKV string (not JSON-parsed) — fix to parse
  consistently on both backends.

### Removing login

- Delete `lib/appwrite.ts`, `context/authContext.tsx`, `hooks/useAppwrite.ts`, `app/signIn.tsx`,
  `react-native-appwrite` dependency, auth redirect in `app/(root)/_layout.tsx`.
- Before deleting: git tag `appwrite-auth` on the last commit that has it.
- Write `docs/appwrite-auth.md`: what it did (Google OAuth via Appwrite session, `account.get()` gate,
  initials avatar), why it was there (learning Appwrite), why removed (progress was local-only, so login
  guarded nothing and blocked offline start), and how to bring it back (tag + env vars). Link from README.

### UI, animation and transition improvements (all in scope)

The existing UI was hand-built while learning the libraries; treat it as a draft, not a baseline.

Practice screen:
1. Card slides/fades out and the next one in (Reanimated `entering`/`exiting`, keyed per question).
2. Grid feedback after submit: your pick red, correct option green; press-scale on options.
3. Result sheet: animates out (not unmounted instantly), height fits content (explanations).
4. Correct-answer glow that also works on Android (shadow props are iOS-only today).
5. Streak moments: red flash on streak break; "New best!" celebration when beating max.
6. Progress bar: smooth easing (replace `Easing.in(bounce)`), animate via transform/scale, not width %.
7. Card grows to fit content (phrases).

Home: 8. staggered entry + press-scale on drill rows; 9. "today" summary (answers · accuracy) replacing
"List of exercises:", tapping opens Stats.

Tabs/navigation: 10. animated tab icon/label (no 24→18 jump, no label pop); 11. smoother push into a
drill; Android header flash fixed.

Profile: 12. remove dead controls (bell, avatar edit, "App language"); 13. rebuild Reset for 4 drills +
"clear stats", with a robust accordion; 14. Theme: Light / Dark / **System**, persisted.

Stats and Learn get the same care from the start (bars/heatmap animate in, tables expand smoothly).

### Review findings (all in scope)

- a. Contrast: white text on light success/error sheets and orange-on-purple card subtitle fail WCAG AA —
  adjust palette so every text/background pair passes.
- b. Theme choice not persisted (resets each launch) — fixed with item 14.
- c. Progress loads after splash hides (Home flashes 0/"Start") — load before hiding splash.
- d. Options select on `onPressIn` (selects while brushing/scrolling); no accessibility labels/roles —
  use `Pressable` `onPress`, find the real iOS cause, add a11y labels/roles.
- e. Fixed sizes (80px options, 250px card, `Dimensions`-based header) — size to content.
- f. Tests: see Verification (deliberately light).
- g. Replace hand-written `storageSet` calls inside Immer producers with Zustand `persist` + MMKV storage
  (Expo Go → AsyncStorage fallback kept); migration lives in persist's `migrate`.
- h. Replace `useFindNavigationParam` header hack: each screen sets its own header.
- i. Small: deprecated Reanimated `Layout` → `LinearTransition`; fix suppressed `exhaustive-deps`
  instead of disabling; drop duplicate runtime font loading only if the config plugin covers it in the
  dev build; dark-theme `error-300` near-black.

Bug fixes: indefinite acc. neuter `eines` → `ein`; `storageGet` JSON parsing inconsistency; any others
found, listed in the final summary.

### Out of scope, next round

- j. Expo SDK upgrade (52 → current). Own round: touches every native lib and needs a fresh dev build.
  Also fixes Android's "not 16 KB page-size compatible" warning shown on launch.

## Stages

Each stage ends with a working app the author can try.

1. **Foundations** — remove login (tag + doc), Zustand persist + migration, grammar data + generators
   with tests, palette contrast, theme persistence + System.
2. **Quiz screen + drills** — generic practice screen, 4 drills, explanations, haptics, Home rework,
   header fix, practice-screen animations (1–7).
3. **Learn + Stats** — reference tables, attempts log, Stats tab.
4. **Polish** — Home/tab/Profile/Reset items (8–13), a11y pass, remaining small fixes, and the status-bar
   area staying white in dark mode (found in Stage 1 testing).

## Process

Personal project: no multi-agent review loops. Implementation is done inline, one commit per logical step,
checked on the emulator at the end of each stage.

## Left to the builder

- Exact visual of heatmap/line chart, colors from the existing theme tokens.
- Exact noun/adjective list and explanation wording (must be correct German).
- Distractor choice for options (prefer plausible forms from the same table).

## Verification

- Tests are deliberately light (personal app): one test file for the grammar data + generators (correct
  answer always in options, ≤ 6 options, no duplicates, a handful of spot-checks like dative fem. after
  ein → `-en`, strong dat. masc. → `-em`, `euer` acc. masc. → `euren`) and one for the progress migration.
  No UI tests.
- `tsc --noEmit` and lint clean.
- Run on Android emulator: each drill, wrong-answer explanation, stats after a few answers, Learn tables,
  theme light/dark, migration with seeded old keys.

## Status (2026-12-09)

Stages 1–4 done and checked on the Android emulator (light and dark). Not checked on iOS or a real phone.
Calls made while building, beyond the decisions above:

- Profile tab renamed **Settings** (no account any more); it holds Theme and Reset.
- Reset is a flat list (per drill: reset streak / reset streak and best; plus "Clear stats"), not accordions.
- Attempts also store a short prompt and the correct answer, so "Most missed" can show them.
- "Most missed" groups by variant (der-word and ein-word separately); the heatmap merges variants.
- Fonts: the dev build embeds them (expo-font plugin); `useFonts` only runs in Expo Go.
- The native splash follows the phone's light/dark setting, not the app's theme; that can't be changed
  without the SDK round.
- Practice button reads **Check** (was "Answer") so it isn't confused with the sheet's "Answer: …".

### Phrases round 2 (2026-12-09)

- Several sentence starters per case (18 in all, e.g. für / ohne / Ich mag; mit / außer / Ich helfe;
  wegen / trotz / statt / innerhalb), so the opening words don't give the case away. No prepositions that
  usually contract with the article (zum, beim, vom, im) and no two-way prepositions.
- Each noun has a kind (person, animal, thing, food, place); adjectives are listed per kind so pairs make
  sense, and a few starters are limited to kinds they fit ("Ich helfe" only people and animals).
- 54 nouns, 8 mass nouns. "with ein" phrases are singular only (plural kein- reads oddly after
  prepositions: "ohne keine Männer"); plural kein- is still drilled in Articles and Adjective endings.
