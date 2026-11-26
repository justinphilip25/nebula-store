import type { App } from "./types";

const BASE = import.meta.env.VITE_API_URL ?? "/api";

export interface AuthUser {
  id: number;
  username: string;
  email: string;
  display_name: string;
  role: "user" | "developer" | "admin";
  avatar: string;
  created_at: string;
}

export interface AuthResponse {
  token: string;
  user: AuthUser;
}

const TOKEN_KEY = "nebula-token";
const USER_KEY = "nebula-user";

export function getToken(): string | null {
  return localStorage.getItem(TOKEN_KEY);
}

export function getUser(): AuthUser | null {
  const raw = localStorage.getItem(USER_KEY);
  if (!raw) return null;
  try {
    return JSON.parse(raw) as AuthUser;
  } catch {
    return null;
  }
}

export function setAuth(token: string, user: AuthUser): void {
  localStorage.setItem(TOKEN_KEY, token);
  localStorage.setItem(USER_KEY, JSON.stringify(user));
}

export function clearAuth(): void {
  localStorage.removeItem(TOKEN_KEY);
  localStorage.removeItem(USER_KEY);
}

async function authRequest<T>(path: string, init?: RequestInit): Promise<T> {
  const token = getToken();
  const headers: Record<string, string> = { "Content-Type": "application/json" };
  if (token) headers["Authorization"] = `Bearer ${token}`;
  const res = await fetch(`${BASE}${path}`, { headers, ...init });
  if (!res.ok) {
    let message = `Request failed (${res.status})`;
    try {
      const body = await res.json();
      if (body?.detail) message = String(body.detail);
    } catch {
      /* ignore */
    }
    throw new Error(message);
  }
  return (await res.json()) as T;
}

export const authApi = {
  register: (payload: { username: string; email: string; password: string; display_name: string }) =>
    authRequest<AuthResponse>("/auth/register", { method: "POST", body: JSON.stringify(payload) }),
  login: (payload: { username: string; password: string }) =>
    authRequest<AuthResponse>("/auth/login", { method: "POST", body: JSON.stringify(payload) }),
  me: () => authRequest<{ user: AuthUser }>("/auth/me"),
  updateProfile: (payload: { display_name?: string; email?: string }) =>
    authRequest<{ user: AuthUser }>("/auth/profile", { method: "PUT", body: JSON.stringify(payload) }),
  adminStats: () => authRequest<{ users: number; apps: number; native_apps: number; reviews: number; pending_submissions: number }>("/admin/stats"),
  adminUsers: (limit?: number) => authRequest<{ users: AuthUser[] }>(`/admin/users?limit=${limit ?? 50}`),
  adminSetRole: (userId: number, role: string) =>
    authRequest<{ user_id: number; role: string }>(`/admin/users/${userId}/role?role=${role}`, { method: "PUT" }),
  adminDeleteUser: (userId: number) =>
    authRequest<{ deleted: boolean; user_id: number }>(`/admin/users/${userId}`, { method: "DELETE" }),
  adminApps: (limit?: number) => authRequest<{ apps: App[] }>(`/admin/apps?limit=${limit ?? 100}`),
  adminDeleteApp: (slug: string) =>
    authRequest<{ deleted: boolean; slug: string }>(`/admin/apps/${slug}`, { method: "DELETE" }),
  adminSubmissions: (status?: string) =>
    authRequest<{ submissions: any[] }>(`/admin/submissions${status ? `?status=${status}` : ""}`),
  adminReviewSubmission: (id: number, status: string, notes?: string) =>
    authRequest<{ submission_id: number; status: string }>(`/admin/submissions/${id}/review?status=${status}&notes=${encodeURIComponent(notes ?? "")}`, { method: "PUT" }),
  developerStats: () => authRequest<{ apps: number; downloads: number }>("/developer/stats"),
  developerSubmissions: () => authRequest<{ submissions: any[] }>("/developer/submissions"),
  developerSubmit: () => authRequest<{ submission_id: number; status: string }>("/developer/submit", { method: "POST", body: JSON.stringify({}) }),
};
