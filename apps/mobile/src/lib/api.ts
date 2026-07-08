import { authClient } from "./auth-client";
import { API_URL } from "./config";

export class ApiError extends Error {
  status: number;
  constructor(message: string, status: number) {
    super(message);
    this.status = status;
  }
}

// Better Auth's `$fetch` is namespaced to its own base path (`/api/auth`), so a
// relative path like "/api/onboarding/plan" resolves to "/api/auth/api/..." and
// 404s. Passing an ABSOLUTE URL makes the underlying better-fetch bypass that
// base path while the client still attaches the session cookie / bearer token
// on both web and native.
export function apiUrl(path: string): string {
  if (path.startsWith("http")) return path;
  return `${API_URL}${path.startsWith("/") ? "" : "/"}${path}`;
}

async function request<T>(path: string, method: string, body?: unknown): Promise<T> {
  const { data, error } = await authClient.$fetch(apiUrl(path), {
    method,
    ...(body !== undefined ? { body } : {}),
  });
  if (error) {
    throw new ApiError(error.message ?? "Request failed", error.status ?? 500);
  }
  return data as T;
}

export function apiPost<T>(path: string, body: unknown): Promise<T> {
  return request<T>(path, "POST", body);
}

export function apiGet<T>(path: string): Promise<T> {
  return request<T>(path, "GET");
}

export function apiPatch<T>(path: string, body: unknown): Promise<T> {
  return request<T>(path, "PATCH", body);
}

export function apiDelete<T>(path: string): Promise<T> {
  return request<T>(path, "DELETE");
}
