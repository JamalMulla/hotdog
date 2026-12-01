import { MODELS } from "@/config/models";

export type CatalogModel = {
  id: string;
  name: string;
  provider: string;
  speed: string;
  zdr: boolean;
  // US dollars per million input tokens
  inputPrice: number;
};

type OpenRouterModel = { id: string; name: string; pricing: { prompt: string } };

async function get<T>(path: string): Promise<T> {
  const res = await fetch(`https://openrouter.ai/api/v1${path}`, { next: { revalidate: 3600 } });
  if (!res.ok) throw new Error(`OpenRouter ${path} returned ${res.status}`);
  return (await res.json()).data;
}

export async function getCatalog(): Promise<CatalogModel[]> {
  const [models, zdrEndpoints] = await Promise.all([
    get<OpenRouterModel[]>("/models"),
    get<{ model_id: string }[]>("/endpoints/zdr"),
  ]);
  const zdr = new Set(zdrEndpoints.map((e) => e.model_id));

  return MODELS.flatMap(({ id, speed }) => {
    const model = models.find((m) => m.id === id);
    if (!model) return [];
    // OpenRouter names look like "Anthropic: Claude Haiku 5.5".
    const [provider, name] = model.name.includes(": ") ? model.name.split(": ", 2) : [id.split("/")[0], model.name];
    return [{ id, name, provider, speed, zdr: zdr.has(id), inputPrice: Number(model.pricing.prompt) * 1e6 }];
  });
}
