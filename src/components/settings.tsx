"use client";

import { createContext, useContext, useEffect, useState } from "react";
import { Loader2 } from "lucide-react";
import { toast } from "sonner";
import { DEFAULT_MODEL } from "@/config/models";
import type { CatalogModel } from "@/lib/catalog";
import { apiFetch } from "@/lib/firebase";
import type { TeamSettings } from "@/lib/team";

type Context = {
  settings: TeamSettings;
  update: (change: Partial<TeamSettings>) => Promise<boolean>;
  catalog: CatalogModel[];
  findModel: (id: string) => CatalogModel | undefined;
};

const SettingsContext = createContext<Context | null>(null);

// Team-wide settings: everyone reads them, admins change them.
export function SettingsProvider({ catalog, children }: { catalog: CatalogModel[]; children: React.ReactNode }) {
  const [settings, setSettings] = useState<TeamSettings | null>(null);
  const findModel = (id: string) => catalog.find((m) => m.id === id);

  useEffect(() => {
    apiFetch("/api/settings")
      .then((res) => (res.ok ? res.json() : Promise.reject()))
      .then(setSettings)
      .catch(() => toast.error("Couldn't load team settings."));
  }, []);

  if (!settings) {
    return (
      <div className="flex min-h-svh w-full items-center justify-center text-muted-foreground">
        <Loader2 className="size-5 animate-spin" />
      </div>
    );
  }

  const update = async (change: Partial<TeamSettings>) => {
    const next = { ...settings, ...change };
    // Turning ZDR on while a non-ZDR model is selected moves the team back to the default.
    if (next.zdr && !findModel(next.model)?.zdr) next.model = DEFAULT_MODEL;
    const previous = settings;
    setSettings(next);
    const res = await apiFetch("/api/settings", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(next),
    });
    if (!res.ok) {
      setSettings(previous);
      toast.error((await res.json().catch(() => null))?.error ?? "Couldn't save settings.");
    }
    return res.ok;
  };

  return <SettingsContext value={{ settings, update, catalog, findModel }}>{children}</SettingsContext>;
}

export function useSettings() {
  const context = useContext(SettingsContext);
  if (!context) throw new Error("useSettings must be used inside SettingsProvider");
  return context;
}
