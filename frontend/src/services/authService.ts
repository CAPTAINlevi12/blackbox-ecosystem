import { apiRequest } from "./apiClient";

export type LearningLevel = "Beginner" | "Intermediate" | "Advanced";

export interface ApiUser {
  id: string;
  email: string;
  username: string;
  full_name: string;
  learning_level: LearningLevel;
  created_at: string;
}

export interface TokenResponse {
  access_token: string;
  token_type: string;
  user: ApiUser;
}

export function registerAccount(payload: {
  email: string;
  username: string;
  password: string;
  full_name: string;
  learning_level: LearningLevel;
}): Promise<TokenResponse> {
  return apiRequest<TokenResponse>("/auth/register", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export function loginAccount(payload: {
  email: string;
  password: string;
}): Promise<TokenResponse> {
  return apiRequest<TokenResponse>("/auth/login", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export function fetchCurrentUser(): Promise<ApiUser> {
  return apiRequest<ApiUser>("/auth/me");
}

export function updateProfile(payload: {
  full_name?: string;
  username?: string;
  learning_level?: LearningLevel;
}): Promise<ApiUser> {
  return apiRequest<ApiUser>("/users/me", {
    method: "PATCH",
    body: JSON.stringify(payload),
  });
}
