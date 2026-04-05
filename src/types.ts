
export interface Evidence {
  id: string;
  type: 'statistic' | 'quote' | 'fact';
  content: string;
  source: string;
  url?: string;
  relevanceScore: number;
}

export interface DebateResponse {
  summary: string;
  evidence: Evidence[];
  suggestedRebuttals?: string[];
}
