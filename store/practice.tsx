import { DrillId } from '@/constants/drills/types';
import { kvStorage } from '@/lib/storage';
import { createSelectors } from '@/utils/createSelectors';
import { produce } from 'immer';
import { create } from 'zustand';
import { createJSONStorage, persist, StateStorage } from 'zustand/middleware';
import { emptyProgress, LEGACY_KEYS, legacyToProgress, Progress } from './progress-migration';

const STORE_NAME = 'practice';
const STORE_VERSION = 1;

interface PracticeState {
  progress: Progress;
  increment: (id: DrillId) => void;
  restart: (id: DrillId) => void;
  reset: (id: DrillId) => void;
}

/** On the first launch after the update, builds the persisted state from the old per-article keys. */
const progressStorage: StateStorage = {
  getItem: async (name) => {
    const stored = await kvStorage.getItem(name);
    if (stored !== null || name !== STORE_NAME) return stored;

    const legacy: Record<string, string | null> = {};
    for (const key of LEGACY_KEYS) legacy[key] = await kvStorage.getItem(key);

    const progress = legacyToProgress((key) => legacy[key] ?? null);
    if (!progress) return null;

    for (const key of LEGACY_KEYS) await kvStorage.removeItem(key);
    return JSON.stringify({ state: { progress }, version: STORE_VERSION });
  },
  setItem: (name, value) => kvStorage.setItem(name, value),
  removeItem: (name) => kvStorage.removeItem(name),
};

const usePracticeStoreBase = create<PracticeState>()(
  persist(
    (set) => ({
      progress: emptyProgress(),

      increment: (id) =>
        set(
          produce((state: PracticeState) => {
            const p = state.progress[id];
            p.current += 1;
            p.max = Math.max(p.max, p.current);
          }),
        ),

      restart: (id) =>
        set(
          produce((state: PracticeState) => {
            state.progress[id].current = 0;
          }),
        ),

      reset: (id) =>
        set(
          produce((state: PracticeState) => {
            state.progress[id] = { current: 0, max: 0 };
          }),
        ),
    }),
    {
      name: STORE_NAME,
      version: STORE_VERSION,
      storage: createJSONStorage(() => progressStorage),
      partialize: (state) => ({ progress: state.progress }),
      // Drills added later get their defaults instead of `undefined`.
      merge: (persisted, current) => ({
        ...current,
        progress: { ...current.progress, ...(persisted as Partial<PracticeState>)?.progress },
      }),
    },
  ),
);

const usePracticeStore = createSelectors(usePracticeStoreBase);

export default usePracticeStore;
