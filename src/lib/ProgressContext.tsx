import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from 'react';
import { loadProgress, saveProgress, type Progress } from './progress';

interface Ctx {
  progress: Progress;
  setProgress: (update: (p: Progress) => Progress) => void;
}

const ProgressCtx = createContext<Ctx | null>(null);

export function ProgressProvider({ children }: { children: ReactNode }) {
  const [progress, setState] = useState<Progress>(() => loadProgress());

  // Pick up changes made in another tab.
  useEffect(() => {
    const onStorage = () => setState(loadProgress());
    window.addEventListener('storage', onStorage);
    return () => window.removeEventListener('storage', onStorage);
  }, []);

  const setProgress = useCallback((update: (p: Progress) => Progress) => {
    setState((prev) => {
      const next = update(prev);
      saveProgress(next);
      return next;
    });
  }, []);

  return <ProgressCtx.Provider value={{ progress, setProgress }}>{children}</ProgressCtx.Provider>;
}

export function useProgress(): Ctx {
  const ctx = useContext(ProgressCtx);
  if (!ctx) throw new Error('useProgress must be used inside ProgressProvider');
  return ctx;
}
