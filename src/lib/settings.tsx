import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import type { Language } from "@/services/types";

export interface Settings {
  name: string;
  language: Language;
  autoSpeak: boolean;
  speechRate: number;
}

const defaults: Settings = { name: "Ramesh Kumar", language: "hinglish", autoSpeak: true, speechRate: 1 };
const KEY = "hivetrust-settings";

const Ctx = createContext<{ settings: Settings; update: (p: Partial<Settings>) => void }>({
  settings: defaults,
  update: () => {},
});

export function SettingsProvider({ children }: { children: ReactNode }) {
  const [settings, setSettings] = useState(defaults);
  useEffect(() => {
    try {
      const raw = localStorage.getItem(KEY);
      if (raw) setSettings({ ...defaults, ...(JSON.parse(raw) as Partial<Settings>) });
    } catch {
      /* ignore */
    }
  }, []);
  const update = (p: Partial<Settings>) =>
    setSettings((s) => {
      const next = { ...s, ...p };
      localStorage.setItem(KEY, JSON.stringify(next));
      return next;
    });
  return <Ctx.Provider value={{ settings, update }}>{children}</Ctx.Provider>;
}

export const useSettings = () => useContext(Ctx);
