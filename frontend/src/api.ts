import type { User } from "./types";

const API = import.meta.env.VITE_API_URL || "http://localhost:4000/api";
let token = localStorage.getItem("collabdocs_token") || "";

export function setToken(value: string) {
  token = value;
  if (value) localStorage.setItem("collabdocs_token", value);
  else localStorage.removeItem("collabdocs_token");
}
export function getToken() { return token; }

async function request<T>(path: string, options: RequestInit = {}): Promise<T> {
  const headers = new Headers(options.headers);
  if (token) headers.set("Authorization", `Bearer ${token}`);
  if (!(options.body instanceof FormData) && options.body) headers.set("Content-Type", "application/json");
  const response = await fetch(`${API}${path}`, { ...options, headers });
  if (!response.ok) {
    const body = await response.json().catch(() => ({ message: "Request failed." }));
    throw new Error(body.message || `Request failed (${response.status})`);
  }
  if (response.status === 204) return undefined as T;
  return response.json();
}

export const api = {
  login: (email: string, password: string) => request<{ token: string; user: User }>("/auth/login", { method: "POST", body: JSON.stringify({ email, password }) }),
  me: () => request<{ user: User }>("/auth/me"),
  listDocuments: () => request<{ documents: any[] }>("/documents"),
  createDocument: (title?: string) => request<{ document: any }>("/documents", { method: "POST", body: JSON.stringify({ title }) }),
  getDocument: (id: string) => request<{ document: any }>(`/documents/${id}`),
  updateDocument: (id: string, data: { title?: string; content?: any }) => request<{ document: any }>(`/documents/${id}`, { method: "PATCH", body: JSON.stringify(data) }),
  deleteDocument: (id: string) => request<void>(`/documents/${id}`, { method: "DELETE" }),
  shares: (id: string) => request<{ shares: any[] }>(`/documents/${id}/shares`),
  share: (id: string, email: string, permission: string) => request(`/documents/${id}/share`, { method: "POST", body: JSON.stringify({ email, permission }) }),
  removeShare: (id: string, shareId: string) => request<void>(`/documents/${id}/share/${shareId}`, { method: "DELETE" }),
  importFile: (file: File) => {
    const data = new FormData(); data.append("file", file);
    return request<{ document: any }>("/uploads/import", { method: "POST", body: data });
  }
};
