import { useEffect, useState } from 'react';

type PersistApi = {
  persist: { hasHydrated: () => boolean; onFinishHydration: (fn: () => void) => () => void };
};

/** True once every given persisted store has loaded its saved state. */
export const useHydrated = (stores: PersistApi[]) => {
  const allDone = () => stores.every((s) => s.persist.hasHydrated());
  const [hydrated, setHydrated] = useState(allDone);

  useEffect(() => {
    if (hydrated) return;
    const unsubs = stores.map((s) => s.persist.onFinishHydration(() => setHydrated(allDone())));
    setHydrated(allDone());
    return () => unsubs.forEach((u) => u());
    // eslint-disable-next-line react-hooks/exhaustive-deps -- the list of stores is static
  }, []);

  return hydrated;
};
