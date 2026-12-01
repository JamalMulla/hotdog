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
  costUsd: number | null;
  provider: string | null;
  feedback: boolean | null;
};

export type Stats = {
  total: number;
  hotdogs: number;
  reviewed: number;
  correct: number;
  avgLatencyMs: number;
  costUsd: number;
  byModel: {
    model: string;
    total: number;
    hotdogs: number;
    reviewed: number;
    correct: number;
    avgLatencyMs: number;
    costUsd: number;
  }[];
  byUser: { userId: string; name: string; email: string; total: number; costUsd: number }[];
  byDay: { day: string; total: number }[];
};
