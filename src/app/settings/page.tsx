"use client";

import { ShieldCheck, ShieldOff } from "lucide-react";
import { PageHeader } from "@/components/page-header";
import { useSettings } from "@/components/settings";
import { Badge } from "@/components/ui/badge";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { DEFAULT_MODEL } from "@/config/models";

export default function SettingsPage() {
  const { settings, update, catalog } = useSettings();
  const providers = [...new Set(catalog.map((m) => m.provider))];

  return (
    <>
      <PageHeader title="Settings" description="Choose the model used for classification and how your data is handled." />

      <section className="space-y-6">
        <div className="flex items-start justify-between gap-6 rounded-lg border p-4">
          <div className="space-y-1">
            <Label htmlFor="zdr" className="flex items-center gap-1.5">
              <ShieldCheck className="size-4" /> Zero data retention
            </Label>
            <p className="text-sm text-muted-foreground">
              Only send images to model providers that don&apos;t store or train on them. Models without a
              zero-data-retention provider are unavailable while this is on.
            </p>
          </div>
          <Switch id="zdr" checked={settings.zdr} onCheckedChange={(zdr) => update({ zdr })} />
        </div>

        <div className="space-y-4">
          <div>
            <h2 className="text-sm font-medium">Model</h2>
            <p className="text-xs text-muted-foreground">Availability and pricing from OpenRouter, refreshed hourly.</p>
          </div>
          {providers.map((provider) => (
            <fieldset key={provider}>
              <legend className="mb-2 text-xs text-muted-foreground">{provider}</legend>
              <div className="divide-y rounded-lg border">
                {catalog
                  .filter((m) => m.provider === provider)
                  .map((m) => (
                    <label
                      key={m.id}
                      className="flex cursor-pointer items-center gap-3 px-3 py-2.5 text-sm has-[:checked]:bg-primary/5 has-[:disabled]:cursor-not-allowed has-[:disabled]:opacity-50"
                    >
                      <input
                        type="radio"
                        name="model"
                        checked={settings.model === m.id}
                        disabled={settings.zdr && !m.zdr}
                        onChange={() => update({ model: m.id })}
                        className="accent-primary"
                      />
                      <span className="flex flex-1 flex-wrap items-center gap-x-2 gap-y-1">
                        {m.name}
                        <span className="text-xs text-muted-foreground">
                          {m.speed} · ${m.inputPrice.toFixed(2)}/M tokens
                        </span>
                        {m.id === DEFAULT_MODEL && <Badge variant="secondary">Default</Badge>}
                      </span>
                      {m.zdr ? (
                        <Badge variant="outline" className="gap-1 text-emerald-700 dark:text-emerald-400">
                          <ShieldCheck /> ZDR
                        </Badge>
                      ) : (
                        <Badge variant="outline" className="gap-1 text-muted-foreground">
                          <ShieldOff /> No ZDR
                        </Badge>
                      )}
                    </label>
                  ))}
              </div>
            </fieldset>
          ))}
        </div>
      </section>
    </>
  );
}
