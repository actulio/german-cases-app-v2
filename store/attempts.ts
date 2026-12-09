import { CaseOption, DrillId, GenderOption } from '@/constants/drills/types';
import { kvStorage } from '@/lib/storage';
import { createSelectors } from '@/utils/createSelectors';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

/** One checked answer. Short keys because thousands of these are stored. */
export type Attempt = {
  d: DrillId;
  /** Groups attempts of the same form, e.g. "adjectives:after ein:dative:feminine". */
  k: string;
  c: CaseOption;
  g?: GenderOption;
  /** Variant label, e.g. "after ein". */
  v: string;
  ok: boolean;
  /** Epoch ms. */
  t: number;
  /** Short prompt, e.g. "Dative · Feminine · after ein". */
  q: string;
  /** Correct answer, e.g. "-en" or "dem + -en". */
  a: string;
};

export const MAX_ATTEMPTS = 5000;

interface AttemptsState {
  attempts: Attempt[];
  record: (attempt: Attempt) => void;
  clear: () => void;
}

const useAttemptsStoreBase = create<AttemptsState>()(
  persist(
    (set) => ({
      attempts: [],
      record: (attempt) =>
        set((s) => ({ attempts: [...s.attempts, attempt].slice(-MAX_ATTEMPTS) })),
      clear: () => set({ attempts: [] }),
    }),
    {
      name: 'attempts',
      version: 1,
      storage: createJSONStorage(() => kvStorage),
      partialize: (s) => ({ attempts: s.attempts }),
    },
  ),
);

const useAttemptsStore = createSelectors(useAttemptsStoreBase);

export default useAttemptsStore;
