"use client";

import { createContext, useContext, useEffect, useState } from "react";
import { DEFAULT_MODEL } from "@/config/models";
import type { CatalogModel } from "@/lib/catalog";

type Settings = { model: string; zdr: boolean };
const DEFAULTS: Settings = { model: DEFAULT_MODEL, zdr: true };
const KEY = "settings";

type Context = {
  settings: Settings;
  update: (change: Partial<Settings>) => void;
  catalog: CatalogModel[];
  findModel: (id: string) => CatalogModel | undefined;
};

const SettingsContext = createContext<Context | null>(null);

export function SettingsProvider({ catalog, children }: { catalog: CatalogModel[]; children: React.ReactNode }) {
  const [settings, setSettings] = useState(DEFAULTS);
  const findModel = (id: string) => catalog.find((m) => m.id === id);

  // A saved model can drop out of the catalog, or lack ZDR once ZDR is switched on.
  const allowed = ({ model, zdr }: Settings) => {
    const info = findModel(model);
    return !!info && (!zdr || info.zdr);
  };

  useEffect(() => {
    try {
      const saved = { ...DEFAULTS, ...JSON.parse(localStorage.getItem(KEY) ?? "{}") };
      // eslint-disable-next-line react-hooks/set-state-in-effect -- localStorage only exists after hydration
      setSettings(allowed(saved) ? saved : { ...saved, model: DEFAULT_MODEL });
    } catch {}
    // eslint-disable-next-line react-hooks/exhaustive-deps -- load once on mount
  }, []);

  const update = (change: Partial<Settings>) => {
    let next = { ...settings, ...change };
    if (!allowed(next)) next = { ...next, model: DEFAULT_MODEL };
    setSettings(next);
    try {
      localStorage.setItem(KEY, JSON.stringify(next));
    } catch {}
  };

  return <SettingsContext value={{ settings, update, catalog, findModel }}>{children}</SettingsContext>;
}

export function useSettings() {
  const context = useContext(SettingsContext);
  if (!context) throw new Error("useSettings must be used inside SettingsProvider");
  return context;
}
