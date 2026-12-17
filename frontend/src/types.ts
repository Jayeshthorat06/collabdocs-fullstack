export interface User { id: string; name: string; email: string; }
export interface DocumentItem {
  id: string; title: string; updated_at: string; owner_id: string;
  owner_name?: string; role: "owner" | "viewer" | "editor";
}
export interface DocumentDetail extends DocumentItem {
  content: any; owner_name: string;
}
export interface ShareItem { id: string; permission: "viewer" | "editor"; user_id: string; name: string; email: string; }
