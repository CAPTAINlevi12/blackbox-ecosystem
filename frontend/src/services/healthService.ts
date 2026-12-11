import { apiRequest } from "./apiClient";

export interface HealthResponse {
  status: "ok" | "degraded";
  service: string;
  environment: string;
  version: string;
  database: {
    connected: boolean;
    dialect: string;
    error?: string | null;
  };
}

export function fetchHealthStatus(): Promise<HealthResponse> {
  return apiRequest<HealthResponse>("/health");
}
