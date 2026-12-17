import { useEffect, useState } from "react";
import { X, UserPlus, Trash2, Users } from "lucide-react";
import { api } from "../api";
import type { ShareItem } from "../types";

export default function ShareDialog({ documentId, onClose }: { documentId: string; onClose: () => void }) {
  const [email, setEmail] = useState("");
  const [permission, setPermission] = useState("viewer");
  const [shares, setShares] = useState<ShareItem[]>([]);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  async function load() { try { const result = await api.shares(documentId); setShares(result.shares); } catch (e: any) { setError(e.message); } }
  useEffect(() => { load(); }, [documentId]);
  async function submit(e: React.FormEvent) {
    e.preventDefault(); setError(""); setBusy(true);
    try { await api.share(documentId, email, permission); setEmail(""); await load(); }
    catch (e: any) { setError(e.message); } finally { setBusy(false); }
  }
  async function remove(id: string) {
    try { await api.removeShare(documentId, id); await load(); } catch (e: any) { setError(e.message); }
  }
  return <div className="modal-backdrop" onMouseDown={e => { if (e.target === e.currentTarget) onClose(); }}>
    <section className="modal share-modal">
      <div className="modal-heading"><div><span className="eyebrow">COLLABORATION</span><h2>Share document</h2></div><button className="icon-button" onClick={onClose}><X size={19}/></button></div>
      <p className="muted">Invite a registered CollabDocs user to this document.</p>
      <form onSubmit={submit} className="share-form">
        <label>Email address<input type="email" required placeholder="teammate@example.com" value={email} onChange={e => setEmail(e.target.value)} /></label>
        <label>Permission<select value={permission} onChange={e => setPermission(e.target.value)}><option value="viewer">Viewer — can read</option><option value="editor">Editor — can make changes</option></select></label>
        <button className="primary-button" disabled={busy}><UserPlus size={16}/>{busy ? "Sharing…" : "Share"}</button>
      </form>
      {error && <div className="error-box">{error}</div>}
      <div className="people-heading"><Users size={16}/> People with access</div>
      {shares.length === 0 ? <p className="empty-small">Only you have access right now.</p> : shares.map(s => <div className="person-row" key={s.id}>
        <div className="avatar small">{s.name.charAt(0)}</div><div className="person-info"><strong>{s.name}</strong><span>{s.email}</span></div>
        <span className="permission-pill">{s.permission}</span><button className="icon-button danger" title="Remove access" onClick={() => remove(s.id)}><Trash2 size={16}/></button>
      </div>)}
    </section>
  </div>;
}
