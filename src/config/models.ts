export type Model = { id: string; name: string; speed: "Fast" | "Thorough" };
export type Provider = { name: string; models: Model[] };

export const PROVIDERS: Provider[] = [
  {
    name: "Anthropic",
    models: [
      { id: "anthropic/claude-haiku-5.5", name: "Claude Haiku 5.5", speed: "Fast" },
      { id: "anthropic/claude-sonnet-5.5", name: "Claude Sonnet 5.5", speed: "Thorough" },
    ],
  },
  {
    name: "OpenAI",
    models: [
      { id: "openai/gpt-6-luna", name: "GPT-6 Luna", speed: "Fast" },
      { id: "openai/gpt-6.2-sol", name: "GPT-6.2 Sol", speed: "Thorough" },
    ],
  },
  {
    name: "Google",
    models: [
      { id: "google/gemini-4-hydrogen", name: "Gemini 4 Hydrogen", speed: "Fast" },
      { id: "google/gemini-4-neon", name: "Gemini 4 Neon", speed: "Thorough" },
    ],
  },
];

export const MODELS = PROVIDERS.flatMap((p) => p.models);
export const DEFAULT_MODEL = "anthropic/claude-haiku-5.5";

export function findModel(id: string) {
  return MODELS.find((m) => m.id === id);
}
