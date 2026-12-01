"use client";

import { ShieldCheck } from "lucide-react";
import { PageHeader } from "@/components/page-header";
import { useSettings } from "@/components/settings";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { PROVIDERS } from "@/config/models";

export default function SettingsPage() {
  const { settings, update } = useSettings();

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
              Only send images to model providers that don&apos;t store or train on them. Requests may be slightly
              slower when fewer providers qualify.
            </p>
          </div>
          <Switch id="zdr" checked={settings.zdr} onCheckedChange={(zdr) => update({ zdr })} />
        </div>

        <div className="space-y-4">
          <h2 className="text-sm font-medium">Model</h2>
          {PROVIDERS.map((provider) => (
            <fieldset key={provider.name}>
              <legend className="mb-2 text-xs text-muted-foreground">{provider.name}</legend>
              <div className="divide-y rounded-lg border">
                {provider.models.map((m) => (
                  <label
                    key={m.id}
                    className="flex cursor-pointer items-center gap-3 px-3 py-2.5 text-sm has-[:checked]:bg-primary/5"
                  >
                    <input
                      type="radio"
                      name="model"
                      checked={settings.model === m.id}
                      onChange={() => update({ model: m.id })}
                      className="accent-primary"
                    />
                    <span className="flex-1">{m.name}</span>
                    <span className="text-xs text-muted-foreground">{m.speed}</span>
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
