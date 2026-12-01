"use client";

import { createContext, useContext, useEffect, useState } from "react";
import { DEFAULT_MODEL, findModel } from "@/config/models";

type Settings = { model: string; zdr: boolean };
const DEFAULTS: Settings = { model: DEFAULT_MODEL, zdr: true };
const KEY = "settings";

const SettingsContext = createContext<{ settings: Settings; update: (s: Partial<Settings>) => void }>({
  settings: DEFAULTS,
  update: () => {},
});

export function SettingsProvider({ children }: { children: React.ReactNode }) {
  const [settings, setSettings] = useState(DEFAULTS);

  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(KEY) ?? "{}");
      // eslint-disable-next-line react-hooks/set-state-in-effect -- localStorage only exists after hydration
      setSettings({ ...DEFAULTS, ...saved, model: findModel(saved.model) ? saved.model : DEFAULT_MODEL });
    } catch {}
  }, []);

  const update = (change: Partial<Settings>) => {
    const next = { ...settings, ...change };
    setSettings(next);
    try {
      localStorage.setItem(KEY, JSON.stringify(next));
    } catch {}
  };

  return <SettingsContext value={{ settings, update }}>{children}</SettingsContext>;
}

export const useSettings = () => useContext(SettingsContext);
