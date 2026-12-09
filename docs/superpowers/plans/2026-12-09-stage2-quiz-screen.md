# Stage 2 — Quiz screen + drills

Spec: `docs/superpowers/specs/2026-12-09-adjectives-pronouns-stats-design.md` (Stage 2, items 1–7, d, e, h, i).
Personal app: inline, no new tests beyond the existing drill tests; verified on the emulator.

## Tasks

1. **Route** `app/(root)/practice/[drill].tsx` replaces `(exercises)/articles/[id]`. Unknown drill → redirect Home.
   The screen draws its own header (back button + progress bar) with safe-area insets; the Stack entry has
   `headerShown: false`, so the Android title flash and the `Dimensions` width hack are gone (h, e).
2. **Gap flow**: `picks[]` per gap, `active` gap index. Tapping an option fills the active gap and moves to the
   next empty one; tapping a filled gap on the card makes it active; tapping the same option clears it.
   Answer is enabled when every gap is filled. Correct = every gap correct. Streak updates on submit.
3. **Card** (`components/practice/QuestionCard.tsx`): label chip, title, subtitle, then either one slot or the
   phrase. Phrase = words + gap slots in a wrapping row; a gap with no space before/after sticks to its word
   (`alt` + `en`). Ending options keep `-` in the grid; the slot drops it. Size to content (7, e).
   Keyed per question: slides in from the right, out to the left (1). Shake on wrong; glow on right via an
   animated halo view behind the card, which works on Android (4).
4. **Options grid** (`components/practice/OptionGrid.tsx`): `Pressable` + `onPress`, press-scale, a11y role
   `button` + label + selected state (d). After submit: your pick red if wrong, the answer green (2).
   `LinearTransition` instead of `Layout` (i). Re-keyed per gap so options fade in.
5. **Result sheet**: content height, slides in/out with entering/exiting (3). Shows correct/incorrect, the full
   correct answer (filled phrase), the explanation, and "New best!" when the streak beats the old best (5).
6. **Progress bar**: translateX fill with `Easing.out(cubic)` (6); flashes red when a streak breaks (5).
7. **Haptics**: selection tick on option tap, success/error notification on submit.
8. **Home**: four drills from `DRILL_IDS` with their own progress, routing to `/practice/[drill]`.
9. Lint (`npx eslint .`), `npx tsc --noEmit`, `npx jest`, then try each drill on the emulator. Commit.
