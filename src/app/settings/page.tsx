"use client";

import { useState } from "react";
import { Loader2, Lock, ShieldCheck, ShieldOff } from "lucide-react";
import { toast } from "sonner";
import { useSession } from "@/components/auth";
import { PageHeader } from "@/components/page-header";
import { useSettings } from "@/components/settings";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import { RESPONSE_FORMAT } from "@/config/prompts";
import { DEFAULT_MODEL } from "@/config/models";

export default function SettingsPage() {
  const { settings, update, catalog } = useSettings();
  const { role } = useSession();
  const readOnly = role !== "admin";
  const providers = [...new Set(catalog.map((m) => m.provider))];

  return (
    <>
      <PageHeader title="Settings" description="The model your team classifies with and how your data is handled." />

      {readOnly && (
        <p className="mb-6 flex items-center gap-2 rounded-lg border bg-muted/40 px-4 py-3 text-sm text-muted-foreground">
          <Lock className="size-4 shrink-0" /> These apply to the whole team. Only admins can change them.
        </p>
      )}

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
          <Switch id="zdr" checked={settings.zdr} onCheckedChange={(zdr) => update({ zdr })} disabled={readOnly} />
        </div>

        <PromptEditor readOnly={readOnly} />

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
                      className="flex cursor-pointer items-center has-[:checked]:opacity-100! gap-3 px-3 py-2.5 text-sm has-[:checked]:bg-primary/5 has-[:disabled]:cursor-not-allowed has-[:disabled]:opacity-50"
                    >
                      <input
                        type="radio"
                        name="model"
                        checked={settings.model === m.id}
                        disabled={readOnly || (settings.zdr && !m.zdr)}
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

function PromptEditor({ readOnly }: { readOnly: boolean }) {
  const { settings, update } = useSettings();
  const [draft, setDraft] = useState(settings.prompt);
  const [saving, setSaving] = useState(false);
  const changed = draft.trim() !== settings.prompt;

  const save = async () => {
    setSaving(true);
    if (await update({ prompt: draft.trim() })) toast.success("Prompt saved. New classifications will use it.");
    setSaving(false);
  };

  return (
    <div className="space-y-2">
      <div>
        <Label htmlFor="prompt" className="text-sm font-medium">
          Prompt
        </Label>
        <p className="text-xs text-muted-foreground">
          What the model is asked about each image. The reply format is added automatically so results can be read.
        </p>
      </div>
      <Textarea
        id="prompt"
        value={draft}
        onChange={(e) => setDraft(e.target.value)}
        readOnly={readOnly}
        className="min-h-20 read-only:bg-muted/40 read-only:text-muted-foreground"
      />
      <p className="font-mono text-xs text-muted-foreground">+ {RESPONSE_FORMAT}</p>
      {!readOnly && (
        <div className="flex justify-end gap-2">
          {changed && (
            <Button variant="ghost" size="sm" onClick={() => setDraft(settings.prompt)} disabled={saving}>
              Discard
            </Button>
          )}
          <Button size="sm" onClick={save} disabled={!changed || !draft.trim() || saving}>
            {saving && <Loader2 className="animate-spin" />}
            Save prompt
          </Button>
        </div>
      )}
    </div>
  );
}
