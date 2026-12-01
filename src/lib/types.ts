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

export type Stats = {
  total: number;
  hotdogs: number;
  reviewed: number;
  correct: number;
  avgLatencyMs: number;
  byModel: { model: string; total: number; hotdogs: number; reviewed: number; correct: number; avgLatencyMs: number }[];
  byDay: { day: string; total: number }[];
};
