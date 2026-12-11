import { apiRequest } from "./apiClient";

export interface ProgressSummary {
  total_sessions: number;
  completed_sessions: number;
  average_mastery: number;
  evaluated_concepts: number;
  total_concepts: number;
  module_counts: Record<string, number>;
}

export interface ActivityHistoryItem {
  id: string;
  module: string;
  scenario_key: string;
  status: string;
  score: number | null;
  duration_sec: number;
  concept_slug: string | null;
  started_at: string;
  completed_at: string | null;
}

export interface ActivityHistoryResponse {
  items: ActivityHistoryItem[];
  total: number;
}

export interface ConceptMasteryItem {
  concept_slug: string;
  concept_title: string;
  domain: string;
  mastery_score: number;
  attempts_count: number;
  last_module: string | null;
  indicators_json: Record<string, unknown>;
  updated_at: string;
}

export interface RecommendationItem {
  concept_slug: string;
  concept_title: string;
  recommended_module: string;
  reason: string;
  current_mastery: number;
}

export function fetchProgressSummary(): Promise<ProgressSummary> {
  return apiRequest<ProgressSummary>("/progress/summary");
}

export function fetchProgressHistory(limit = 10): Promise<ActivityHistoryResponse> {
  return apiRequest<ActivityHistoryResponse>(`/progress/history?limit=${limit}`);
}

export function fetchConceptMastery(): Promise<ConceptMasteryItem[]> {
  return apiRequest<ConceptMasteryItem[]>("/progress/mastery");
}

export function fetchRecommendations(): Promise<RecommendationItem[]> {
  return apiRequest<RecommendationItem[]>("/progress/recommendations");
}
