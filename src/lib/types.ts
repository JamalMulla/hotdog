export type Classification = {
  id: string;
  createdAt: string;
  user: string;
  fileName: string;
  imageUrl: string;
  hotdog: boolean;
  confidence: number;
  model: string;
  zdr: boolean;
  latencyMs: number;
  feedback: boolean | null;
};
