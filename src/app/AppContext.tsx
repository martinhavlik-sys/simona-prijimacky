import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import type { Attempt, Session, Settings, Starred } from '../db/db';
import { DEFAULT_SETTINGS, requestPersistentStorage } from '../db/db';
import { getAllAttempts, getAllSrs, getSettings, listSessions, listStarred, saveSettings } from '../db/repo';
import type { SrsState } from '../lib/srs';
import { SCHOOL_BY_ID } from '../data/schools';
import type { School } from '../data/types';

export type AppData = {
  attempts: Attempt[];
  srs: Map<string, SrsState>;
  starred: Starred[];
  sessions: Session[];
};

type Ctx = {
  ready: boolean;
  error: string | null;
  settings: Settings;
  school: School | undefined;
  data: AppData;
  persisted: boolean | null;
  updateSettings: (patch: Partial<Settings>) => Promise<void>;
  reload: () => Promise<void>;
};

const EMPTY: AppData = { attempts: [], srs: new Map(), starred: [], sessions: [] };
const AppCtx = createContext<Ctx | null>(null);

export function AppProvider({ children }: { children: ReactNode }) {
  const [ready, setReady] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [settings, setSettings] = useState<Settings>(DEFAULT_SETTINGS);
  const [data, setData] = useState<AppData>(EMPTY);
  const [persisted, setPersisted] = useState<boolean | null>(null);

  const reload = useCallback(async () => {
    try {
      const [s, attempts, srs, starred, sessions] = await Promise.all([
        getSettings(), getAllAttempts(), getAllSrs(), listStarred(), listSessions(),
      ]);
      setSettings(s);
      // odpovede z režimu neoverených otázok sa nezapočítavajú do štatistík pripravenosti
      setData({ attempts: attempts.filter((a) => a.mode !== 'unverified'), srs, starred, sessions });
      setError(null);
    } catch (e) {
      console.error(e);
      setError('Nepodarilo sa otvoriť lokálne úložisko. Skontroluj, či prehliadač nie je v súkromnom režime.');
    } finally {
      setReady(true);
    }
  }, []);

  useEffect(() => {
    void reload();
    void requestPersistentStorage().then(setPersisted);
  }, [reload]);

  const updateSettings = useCallback(async (patch: Partial<Settings>) => {
    const next = await saveSettings(patch);
    setSettings(next);
  }, []);

  const value = useMemo<Ctx>(
    () => ({
      ready, error, settings, data, persisted, updateSettings, reload,
      school: settings.targetSchoolId ? SCHOOL_BY_ID.get(settings.targetSchoolId) : undefined,
    }),
    [ready, error, settings, data, persisted, updateSettings, reload],
  );
  return <AppCtx.Provider value={value}>{children}</AppCtx.Provider>;
}

export function useApp(): Ctx {
  const ctx = useContext(AppCtx);
  if (!ctx) throw new Error('useApp mimo AppProvider');
  return ctx;
}
