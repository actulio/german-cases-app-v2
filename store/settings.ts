import { kvStorage } from '@/lib/storage';
import { colorScheme } from 'nativewind';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

export type ThemePreference = 'light' | 'dark' | 'system';

interface SettingsState {
  theme: ThemePreference;
  setTheme: (theme: ThemePreference) => void;
}

const useSettingsStore = create<SettingsState>()(
  persist(
    (set) => ({
      theme: 'system',
      setTheme: (theme) => set({ theme }),
    }),
    {
      name: 'settings',
      version: 1,
      storage: createJSONStorage(() => kvStorage),
      partialize: (state) => ({ theme: state.theme }),
      // Apply the saved theme before the splash hides, so the app never flashes the wrong one.
      onRehydrateStorage: () => (state) => {
        if (state) colorScheme.set(state.theme);
      },
    },
  ),
);

export default useSettingsStore;
