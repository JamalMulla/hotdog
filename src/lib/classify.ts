import { env } from "@/config/env";
import { RESPONSE_FORMAT } from "@/config/prompts";

export type Verdict = {
  hotdog: boolean;
  confidence: number;
  // As charged by OpenRouter, in US dollars.
  costUsd: number | null;
  generationId: string;
  provider: string;
};

export async function classify(image: File, model: string, zdr: boolean, prompt: string): Promise<Verdict> {
  const base64 = Buffer.from(await image.arrayBuffer()).toString("base64");
  const res = await fetch("https://openrouter.ai/api/v1/chat/completions", {
    method: "POST",
    headers: { Authorization: `Bearer ${env.openrouterKey}`, "Content-Type": "application/json" },
    body: JSON.stringify({
      model,
      // Only route to providers that don't retain prompts or images.
      ...(zdr && { provider: { zdr: true } }),
      messages: [
        {
          role: "user",
          content: [
            { type: "text", text: `${prompt}\n${RESPONSE_FORMAT}` },
            { type: "image_url", image_url: { url: `data:${image.type};base64,${base64}` } },
          ],
        },
      ],
    }),
    signal: AbortSignal.timeout(30_000),
  });
  if (!res.ok) throw new Error(`OpenRouter returned ${res.status}: ${await res.text()}`);

  const completion = await res.json();
  const text: string = completion.choices[0].message.content;
  const json = text.match(/\{[\s\S]*\}/)?.[0];
  if (!json) throw new Error(`Model didn't return JSON: ${text}`);
  const { hotdog, confidence } = JSON.parse(json);
  if (typeof hotdog !== "boolean") throw new Error(`Model returned an unexpected answer: ${text}`);
  return {
    hotdog,
    confidence: Number(confidence) || 0,
    costUsd: completion.usage?.cost ?? null,
    generationId: completion.id,
    provider: completion.provider,
  };
}
