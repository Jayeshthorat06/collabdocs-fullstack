import { useEffect, useMemo, useRef, useState } from "react";
import { FileText, Plus, Search, Upload, MoreHorizontal, Share2, Clock3, LogOut, Cloud, ChevronLeft, Users, Trash2, X, Check, LoaderCircle, FileUp, Sparkles } from "lucide-react";
import { api, getToken, setToken } from "./api";
import Editor from "./components/Editor";
import ShareDialog from "./components/ShareDialog";
import type { DocumentDetail, DocumentItem, User } from "./types";

type SaveState = "saved" | "saving" | "error";
export default function App() {
  const [user, setUser] = useState<User | null>(null);
  const [documents, setDocuments] = useState<DocumentItem[]>([]);
  const [active, setActive] = useState<DocumentDetail | null>(null);
  const [view, setView] = useState<"all" | "owned" | "shared">("all");
  const [search, setSearch] = useState("");
  const [loginEmail, setLoginEmail] = useState("alex@collabdocs.demo");
  const [loginPassword, setLoginPassword] = useState("DemoPass123!");
  const [loginError, setLoginError] = useState("");
  const [loading, setLoading] = useState(true);
  const [saveState, setSaveState] = useState<SaveState>("saved");
  const [shareOpen, setShareOpen] = useState(false);
  const [renameOpen, setRenameOpen] = useState(false);
  const [newTitle, setNewTitle] = useState("");
  const [notice, setNotice] = useState("");
  const timer = useRef<number | undefined>(undefined);
  const fileRef = useRef<HTMLInputElement>(null);

  async function refreshDocs() {
    const result = await api.listDocuments();
    setDocuments(result.documents);
  }
  async function openDoc(id: string) {
    try { const result = await api.getDocument(id); setActive(result.document); setSaveState("saved"); }
    catch (e: any) { setNotice(e.message); }
  }
  useEffect(() => {
    (async () => {
      if (getToken()) {
        try { const result = await api.me(); setUser(result.user); await refreshDocs(); }
        catch { setToken(""); }
      }
      setLoading(false);
    })();
  }, []);

  async function login(e: React.FormEvent) {
    e.preventDefault(); setLoginError("");
    try {
      const result = await api.login(loginEmail, loginPassword);
      setToken(result.token); setUser(result.user); await refreshDocs();
    } catch (e: any) { setLoginError(e.message); }
  }
  function logout() { setToken(""); setUser(null); setActive(null); setDocuments([]); }

  async function createDoc() {
    try { const result = await api.createDocument(); await refreshDocs(); setActive(result.document); setNotice(""); }
    catch (e: any) { setNotice(e.message); }
  }
  async function importFile(file?: File) {
    if (!file) return;
    try { const result = await api.importFile(file); await refreshDocs(); setActive(result.document); setNotice("File imported successfully."); }
    catch (e: any) { setNotice(e.message); }
    finally { if (fileRef.current) fileRef.current.value = ""; }
  }
  function scheduleSave(patch: { title?: string; content?: any }) {
    if (!active || active.role === "viewer") return;
    setActive(current => current ? { ...current, ...patch } : current);
    setSaveState("saving");
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(async () => {
      try {
        await api.updateDocument(active.id, patch);
        setSaveState("saved");
        await refreshDocs();
      } catch { setSaveState("error"); }
    }, 700);
  }
  async function rename() {
    if (!active || !newTitle.trim()) return;
    try {
      const result = await api.updateDocument(active.id, { title: newTitle.trim() });
      setActive(current => current ? { ...current, title: result.document.title } : current);
      setRenameOpen(false); await refreshDocs();
    } catch (e: any) { setNotice(e.message); }
  }
  async function deleteDoc(doc: DocumentItem) {
    if (!window.confirm(`Delete "${doc.title}"? This cannot be undone.`)) return;
    try { await api.deleteDocument(doc.id); if (active?.id === doc.id) setActive(null); await refreshDocs(); }
    catch (e: any) { setNotice(e.message); }
  }
  const filtered = useMemo(() => documents.filter(d => {
    const matchesView = view === "all" || (view === "owned" ? d.role === "owner" : d.role !== "owner");
    return matchesView && d.title.toLowerCase().includes(search.toLowerCase());
  }), [documents, view, search]);
  const ownedCount = documents.filter(d => d.role === "owner").length;
  const sharedCount = documents.filter(d => d.role !== "owner").length;

  if (loading) return <div className="loading-screen"><div className="brand-mark"><FileText/></div><p>Opening your workspace…</p></div>;
  if (!user) return <main className="login-page">
    <div className="login-art"><div className="art-orb orb-one"/><div className="art-orb orb-two"/><div className="art-copy"><div className="brand light"><div className="brand-mark"><FileText size={20}/></div>collabdocs</div><h1>Good ideas<br/>grow together.</h1><p>A calm space for your team's best thinking.</p><div className="art-note"><Sparkles size={16}/> Write. Share. Move forward.</div></div></div>
    <div className="login-panel"><form className="login-card" onSubmit={login}>
      <span className="eyebrow">YOUR WORKSPACE</span><h2>Welcome back</h2><p className="muted">Sign in to continue to your documents.</p>
      <label>Email address<input type="email" value={loginEmail} onChange={e => setLoginEmail(e.target.value)} required/></label>
      <label>Password<input type="password" value={loginPassword} onChange={e => setLoginPassword(e.target.value)} required/></label>
      {loginError && <div className="error-box">{loginError}</div>}
      <button className="primary-button full">Sign in <span>→</span></button>
      <div className="demo-hint"><strong>Demo accounts</strong><span>alex@collabdocs.demo / DemoPass123!</span><span>sam@collabdocs.demo / DemoPass123!</span><button type="button" onClick={() => { setLoginEmail("sam@collabdocs.demo"); setLoginPassword("DemoPass123!"); }}>Try collaborator account</button></div>
    </form></div>
  </main>;

  return <div className="app-shell">
    <aside className="sidebar">
      <div className="brand"><div className="brand-mark"><FileText size={19}/></div>collabdocs</div>
      <button className="new-doc-button" onClick={createDoc}><Plus size={17}/> New document</button>
      <div className="nav-label">WORKSPACE</div>
      <button className={`nav-item ${view === "all" ? "selected" : ""}`} onClick={() => setView("all")}><FileText size={17}/> All documents <span>{documents.length}</span></button>
      <button className={`nav-item ${view === "owned" ? "selected" : ""}`} onClick={() => setView("owned")}><FileText size={17}/> My documents <span>{ownedCount}</span></button>
      <button className={`nav-item ${view === "shared" ? "selected" : ""}`} onClick={() => setView("shared")}><Users size={17}/> Shared with me <span>{sharedCount}</span></button>
      <div className="sidebar-bottom"><div className="storage-card"><div className="storage-icon"><Cloud size={17}/></div><strong>Your workspace</strong><p>Your documents are safely stored in the cloud database.</p><div className="storage-line"><span/></div><small>PostgreSQL connected via API</small></div>
        <div className="profile-row"><div className="avatar">{user.name.charAt(0)}</div><div className="profile-info"><strong>{user.name}</strong><span>{user.email}</span></div><button className="icon-button" title="Sign out" onClick={logout}><LogOut size={17}/></button></div>
      </div>
    </aside>
    <main className="main-area">
      {active ? <div className="document-view">
        <header className="editor-topbar"><button className="back-button" onClick={() => setActive(null)}><ChevronLeft size={17}/> All documents</button><div className="topbar-right">
          <div className={`save-indicator ${saveState}`}><span className="save-dot"/>{saveState === "saving" ? "Saving…" : saveState === "error" ? "Save failed" : "Saved"}</div>
          {active.role === "owner" && <button className="secondary-button" onClick={() => setShareOpen(true)}><Share2 size={16}/> Share</button>}
          <div className="avatar mini" title={user.name}>{user.name.charAt(0)}</div>
        </div></header>
        <section className="document-canvas">
          <div className="document-meta"><div className="doc-type"><span className="doc-type-icon"><FileText size={16}/></span> DOCUMENT <span className="meta-divider">·</span> {active.role === "owner" ? "Owned by you" : `Shared by ${active.owner_name}`}</div>
            {active.role === "owner" && <button className="text-button" onClick={() => { setNewTitle(active.title); setRenameOpen(true); }}>Rename document</button>}
          </div>
          <h1 className="document-title">{active.title}</h1>
          <div className="document-subtitle"><Clock3 size={14}/> Last edited {new Date(active.updated_at).toLocaleString()}</div>
          <Editor key={active.id} content={active.content} editable={active.role !== "viewer"} onChange={content => scheduleSave({ content })}/>
          {active.role === "viewer" && <div className="readonly-note">You have viewer access. Ask the owner for edit permission to make changes.</div>}
          <div className="editor-footer"><span>Made for focused collaboration</span><span>CollabDocs</span></div>
        </section>
      </div> : <div className="dashboard">
        <header className="dashboard-header"><div><span className="eyebrow">THURSDAY, DECEMBER 17</span><h1>Your workspace</h1><p>Keep your team's thoughts moving forward.</p></div><div className="header-actions"><button className="secondary-button" onClick={() => fileRef.current?.click()}><Upload size={16}/> Import file</button><button className="primary-button" onClick={createDoc}><Plus size={17}/> New document</button><input ref={fileRef} type="file" accept=".txt,.md,text/plain,text/markdown" hidden onChange={e => importFile(e.target.files?.[0])}/></div></header>
        {notice && <div className="notice"><span>{notice}</span><button onClick={() => setNotice("")}><X size={15}/></button></div>}
        <div className="welcome-banner"><div><span className="banner-kicker">A LITTLE SPACE TO THINK</span><h2>Make room for great work.</h2><p>Create a document, capture an idea, or bring someone into the conversation.</p><button onClick={createDoc}>Start writing <span>→</span></button></div><div className="banner-graphic"><div className="paper paper-back"/><div className="paper paper-front"><i/><i/><i/><b/><i/><i/></div><div className="sparkle s1">✳</div><div className="sparkle s2">✦</div></div></div>
        <section className="documents-section">
          <div className="section-heading"><div><h2>{view === "shared" ? "Shared with me" : view === "owned" ? "My documents" : "Recent documents"}</h2><p>{filtered.length} {filtered.length === 1 ? "document" : "documents"} in this view</p></div>
            <div className="search-box"><Search size={16}/><input placeholder="Search documents…" value={search} onChange={e => setSearch(e.target.value)}/></div>
          </div>
          {filtered.length === 0 ? <div className="empty-state"><div className="empty-icon"><FileText size={24}/></div><h3>{search ? "No matching documents" : "Nothing here yet"}</h3><p>{search ? "Try another search term." : "Create your first document or import a text file to get started."}</p>{!search && <button className="secondary-button" onClick={createDoc}><Plus size={16}/> Create a document</button>}</div> :
            <div className="document-grid">{filtered.map(doc => <article className="document-card" key={doc.id} onClick={() => openDoc(doc.id)}>
              <div className="card-preview"><div className="preview-page"><div className="preview-heading"/><div/><div/><div className="short"/><div className="preview-subheading"/><div/><div/><div className="short"/></div><div className="card-menu"><button className="icon-button" onClick={e => { e.stopPropagation(); if (doc.role === "owner") deleteDoc(doc); }} title={doc.role === "owner" ? "Delete document" : "No owner actions"}><MoreHorizontal size={18}/></button></div></div>
              <div className="card-info"><div className="card-title-row"><h3>{doc.title}</h3>{doc.role !== "owner" && <span className="shared-tag">Shared</span>}</div><p>{doc.role === "owner" ? "You" : `Shared by ${doc.owner_name}`} · {new Date(doc.updated_at).toLocaleDateString()}</p><div className="card-bottom"><span><FileText size={13}/> {doc.role === "owner" ? "My document" : `${doc.role} access`}</span><span className="open-arrow">↗</span></div></div>
            </article>)}</div>}
        </section>
        <footer className="dashboard-footer">A thoughtful place for shared work <span>·</span> CollabDocs</footer>
      </div>}
    </main>
    {shareOpen && active && <ShareDialog documentId={active.id} onClose={() => setShareOpen(false)}/>}
    {renameOpen && <div className="modal-backdrop"><section className="modal"><div className="modal-heading"><h2>Rename document</h2><button className="icon-button" onClick={() => setRenameOpen(false)}><X size={18}/></button></div><label>Document name<input autoFocus value={newTitle} onChange={e => setNewTitle(e.target.value)} onKeyDown={e => e.key === "Enter" && rename()}/></label><div className="modal-actions"><button className="secondary-button" onClick={() => setRenameOpen(false)}>Cancel</button><button className="primary-button" onClick={rename}>Save name</button></div></section></div>}
  </div>;
}
