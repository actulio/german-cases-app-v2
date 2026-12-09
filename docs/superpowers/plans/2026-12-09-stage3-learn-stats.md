# Stage 3 — Learn + Stats

Spec: `docs/superpowers/specs/2026-12-09-adjectives-pronouns-stats-design.md` (Learn, Stats, Storage → attempts).
Inline, light tests (one file for the stats helpers).

## Tasks

1. **Attempts log** `store/attempts.ts`: Zustand persist, key `attempts`, `{ d, k, c, g?, v, ok, t, q, a }`
   (`q` = short prompt, `a` = correct answer; both added to the spec's shape so "worst forms" can show them),
   capped at the last 5,000. Actions `record(attempt)`, `clear()`. The practice screen records on Check.
   The splash also waits for this store.
2. **Helpers** `utils/stats.ts` (pure, tested): `tally`, `byDrill`, `heatmap(drill)` (case × gender; personal
   pronouns have no gender and are left out), `byDay(days, now)` (local dates, last 14), `worstForms(n=5, min=3)`.
3. **Stats tab** `app/(root)/(tabs)/stats.tsx` between Learn and Profile:
   - totals: answers, accuracy, today;
   - accuracy per drill: bars that grow in, with best streak;
   - heatmap with a drill selector: green ≥ 85 %, peach ≥ 60 %, red below, grey with no answers;
   - accuracy by day: react-native-svg line, gaps on days with no answers;
   - 5 worst forms with the answer; empty state before any answers.
4. **Learn tab**: selector Articles / Adjectives / Pronouns; tables (row = case, column = gender) inside an
   Accordion rebuilt to measure its content and animate height (first one open). Rule notes from the drill data.
5. Lint, tsc, jest, emulator check, commit.
