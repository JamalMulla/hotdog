// The models we offer. Names, providers, pricing and ZDR availability come live from OpenRouter
// (src/lib/catalog.ts); a model OpenRouter retires simply drops out of the list.
export const MODELS = [
  { id: "anthropic/claude-haiku-5.5", speed: "Fast" },
  { id: "anthropic/claude-sonnet-5.5", speed: "Thorough" },
  { id: "openai/gpt-6-luna", speed: "Fast" },
  { id: "openai/gpt-6.2-sol", speed: "Thorough" },
  { id: "google/gemini-4-hydrogen", speed: "Fast" },
  { id: "google/gemini-4-neon", speed: "Thorough" },
  { id: "qwen/qwen3.8-flash", speed: "Fast" },
  { id: "qwen/qwen4-max", speed: "Thorough" },
  { id: "deepseek/deepseek-v4.1-flash", speed: "Fast" },
] as const;

export const DEFAULT_MODEL = "anthropic/claude-haiku-5.5";
