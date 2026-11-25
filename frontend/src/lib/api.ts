import type { App, AppList, Bootstrap, Category, SortKey } from "./types";

const BASE = import.meta.env.VITE_API_URL ?? "/api";

export const API_BASE = BASE;

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const res = await fetch(`${BASE}${path}`, {
    headers: { "Content-Type": "application/json" },
    ...init,
  });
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

export interface UploadPayload {
  name: string;
  developer: string;
  tagline: string;
  description: string;
  category: string;
  icon: string;
  version: string;
  tags: string;
  whatsNew: string;
  colorFrom: string;
  colorTo: string;
}

function uploadFile(
  file: File,
  payload: UploadPayload,
  onProgress?: (percent: number) => void,
): Promise<App> {
  const form = new FormData();
  form.append("file", file, file.name);
  form.append("name", payload.name);
  form.append("developer", payload.developer);
  form.append("tagline", payload.tagline);
  form.append("description", payload.description);
  form.append("category", payload.category);
  form.append("icon", payload.icon);
  form.append("version", payload.version);
  form.append("tags", payload.tags);
  form.append("whats_new", payload.whatsNew);
  form.append("color_from", payload.colorFrom);
  form.append("color_to", payload.colorTo);

  return new Promise<App>((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    xhr.open("POST", `${BASE}/apps/upload`);
    xhr.upload.addEventListener("progress", (event) => {
      if (event.lengthComputable && onProgress) {
        onProgress(Math.round((event.loaded / event.total) * 100));
      }
    });
    xhr.addEventListener("load", () => {
      let body: unknown = null;
      try {
        body = JSON.parse(xhr.responseText);
      } catch {
        /* ignore non-JSON responses */
      }
      if (xhr.status >= 200 && xhr.status < 300) {
        resolve(body as App);
        return;
      }
      const detail =
        body && typeof body === "object" && "detail" in body
          ? String((body as { detail: unknown }).detail)
          : `Upload failed (${xhr.status})`;
      reject(new Error(detail));
    });
    xhr.addEventListener("error", () => reject(new Error("Could not reach the Nebula API")));
    xhr.addEventListener("abort", () => reject(new Error("Upload cancelled")));
    xhr.send(form);
  });
}

export const api = {
  bootstrap: () => request<Bootstrap>("/bootstrap"),
  apps: (params: {
    q?: string;
    category?: string;
    sort?: SortKey;
    limit?: number;
    native?: boolean;
  }) => {
    const query = new URLSearchParams();
    if (params.q) query.set("q", params.q);
    if (params.category) query.set("category", params.category);
    if (params.sort) query.set("sort", params.sort);
    if (params.native !== undefined) query.set("native", String(params.native));
    query.set("limit", String(params.limit ?? 60));
    const qs = query.toString();
    return request<AppList>(`/apps${qs ? `?${qs}` : ""}`);
  },
  app: (slug: string) => request<App>(`/apps/${slug}`),
  categories: () => request<Category[]>("/categories"),
  library: () => request<App[]>("/library"),
  wishlist: () => request<App[]>("/wishlist"),
  install: (slug: string, installed: boolean) =>
    request<{ slug: string; installed: boolean; downloads: number }>(`/apps/${slug}/install`, {
      method: "POST",
      body: JSON.stringify({ installed }),
    }),
  toggleWishlist: (slug: string) =>
    request<{ slug: string; wishlist: boolean }>(`/apps/${slug}/wishlist`, { method: "POST" }),
  addReview: (slug: string, payload: { author: string; rating: number; text: string }) =>
    request<{ review: import("./types").Review; rating: number; ratingsCount: number }>(
      `/apps/${slug}/reviews`,
      { method: "POST", body: JSON.stringify(payload) },
    ),
  upload: uploadFile,
  downloadUrl: (slug: string) => `${BASE}/apps/${slug}/download`,
  launch: (slug: string) =>
    request<{ launched: boolean; file: string; size: string }>(`/apps/${slug}/launch`, {
      method: "POST",
    }),
  reveal: (slug: string) =>
    request<{ revealed: boolean; path: string }>(`/apps/${slug}/reveal`, { method: "POST" }),
  remove: (slug: string) =>
    request<{ deleted: boolean; slug: string }>(`/apps/${slug}`, { method: "DELETE" }),
  stats: () =>
    request<{ apps: number; downloads: number; developers: number; installed: number }>("/stats"),
};
