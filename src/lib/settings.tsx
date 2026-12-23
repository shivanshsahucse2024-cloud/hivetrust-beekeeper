import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import type { Language } from "@/services/types";
import { useAuth } from "@/lib/auth/AuthProvider";

export interface Settings {
  name: string;
  language: Language;
  autoSpeak: boolean;
  speechRate: number;
}

const defaults: Settings = { name: "", language: "hinglish", autoSpeak: true, speechRate: 1 };

const Ctx = createContext<{ settings: Settings; update: (p: Partial<Settings>) => void }>({
  settings: defaults,
  update: () => {},
});

export function SettingsProvider({ children }: { children: ReactNode }) {
  const { user } = useAuth();
  const storageKey = `hivetrust-settings-${user?.id ?? "guest"}`;
  const fullName = user?.user_metadata?.["full_name"] as string | undefined;
  const userDefaults = useMemo(
    () => ({ ...defaults, name: fullName ?? "" }),
    [fullName],
  );
  const [settings, setSettings] = useState(userDefaults);
  const [loadedStorageKey, setLoadedStorageKey] = useState(storageKey);
  useEffect(() => {
    setSettings(userDefaults);
    try {
      const raw = localStorage.getItem(storageKey);
      if (raw) setSettings({ ...userDefaults, ...(JSON.parse(raw) as Partial<Settings>) });
    } catch {
      /* ignore */
    }
    setLoadedStorageKey(storageKey);
  }, [storageKey, fullName, userDefaults]);
  const update = (p: Partial<Settings>) =>
    setSettings((s) => {
      const next = { ...s, ...p };
      localStorage.setItem(storageKey, JSON.stringify(next));
      return next;
    });
  return (
    <Ctx.Provider value={{ settings: loadedStorageKey === storageKey ? settings : userDefaults, update }}>
      {children}
    </Ctx.Provider>
  );
}

export const useSettings = () => useContext(Ctx);
