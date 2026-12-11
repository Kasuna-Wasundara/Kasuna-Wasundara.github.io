import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { CATEGORIES, categoryLabel, formatDate, type Work } from "@portfolio/shared";
import { deleteWork, listWorks, reorder, saveWork } from "./api";
import { MOCK } from "./api";
import { Editor } from "./Editor";
import { Thumb } from "./Thumb";

type Toast = { id: number; msg: string; bad?: boolean };

export function Dashboard({ onSignOut }: { onSignOut: () => void }) {
  const [works, setWorks] = useState<Work[]>([]);
  const [loading, setLoading] = useState(true);
  const [q, setQ] = useState("");
  const [cat, setCat] = useState("all");
  const [status, setStatus] = useState("all");
  const [editing, setEditing] = useState<Work | "new" | null>(null);
  const [del, setDel] = useState<Work | null>(null);
  const [toasts, setToasts] = useState<Toast[]>([]);
  const dragId = useRef<string | null>(null);
  const [overId, setOverId] = useState<string | null>(null);

  const toast = useCallback((msg: string, bad = false) => {
    const id = Date.now() + Math.random();
    setToasts((t) => [...t, { id, msg, bad }]);
    setTimeout(() => setToasts((t) => t.filter((x) => x.id !== id)), 3600);
  }, []);

  const load = useCallback(async () => {
    try { setWorks(await listWorks()) } catch (e) { toast(e instanceof Error ? e.message : "Couldn’t load works.", true) }
    setLoading(false);
  }, [toast]);
  useEffect(() => { load() }, [load]);

  const filtered = useMemo(() => works.filter((w) =>
    (cat === "all" || w.categories.includes(cat as never)) &&
    (status === "all" || (status === "published" ? w.published : !w.published)) &&
    (!q || (w.title + w.client + w.slug).toLowerCase().includes(q.toLowerCase()))), [works, q, cat, status]);
  const canDrag = !q && cat === "all" && status === "all";

  const patch = async (w: Work, change: Partial<Work>) => {
    const next = { ...w, ...change };
    setWorks((all) => all.map((x) => (x.id === w.id ? next : x)));
    try { const { id, ...rest } = next; await saveWork({ id, ...rest }) } catch (e) { toast(e instanceof Error ? e.message : "Couldn’t save.", true); load() }
  };

  const drop = async (target: Work) => {
    const from = dragId.current; dragId.current = null; setOverId(null);
    if (!from || from === target.id || !canDrag) return;
    const list = [...works];
    const i = list.findIndex((w) => w.id === from), j = list.findIndex((w) => w.id === target.id);
    const [m] = list.splice(i, 1); list.splice(j, 0, m);
    setWorks(list);
    try { await reorder(list.map((w) => w.id)); toast("Order saved") } catch { toast("Couldn’t save the order.", true); load() }
  };

  const confirmDelete = async () => {
    if (!del) return;
    const w = del; setDel(null);
    try { await deleteWork(w.id); setWorks((all) => all.filter((x) => x.id !== w.id)); toast(`Deleted “${w.title}”`) }
    catch (e) { toast(e instanceof Error ? e.message : "Couldn’t delete.", true) }
  };

  return (
    <div className="shell">
      <header className="bar">
        <div className="bar-l"><p className="login-logo"><span>Kasuna</span><span>Wasundara</span></p><span className="pill-tag">Studio</span>{MOCK && <span className="pill-tag warn">Local demo data</span>}</div>
        <button className="btn ghost" onClick={onSignOut}>Sign out</button>
      </header>

      <main className="wrap">
        <div className="head">
          <div><h1>Works</h1><p className="muted">{works.length} total · {works.filter((w) => w.published).length} published</p></div>
          <button className="btn primary" onClick={() => setEditing("new")}>New work</button>
        </div>

        <div className="tools">
          <input className="search" placeholder="Search title, client or slug" value={q} onChange={(e) => setQ(e.target.value)} aria-label="Search works" />
          <div className="seg" role="group" aria-label="Category">
            {[{ id: "all", label: "All" }, ...CATEGORIES].map((c) => <button key={c.id} aria-pressed={cat === c.id} onClick={() => setCat(c.id)}>{c.label}</button>)}
          </div>
          <div className="seg" role="group" aria-label="Status">
            {["all", "published", "draft"].map((s) => <button key={s} aria-pressed={status === s} onClick={() => setStatus(s)}>{s[0].toUpperCase() + s.slice(1)}</button>)}
          </div>
        </div>
        {canDrag && works.length > 1 && <p className="hint">Drag a row by its handle to change the order on the site.</p>}

        <ul className="rows">
          {loading && <li className="empty">Loading works…</li>}
          {!loading && filtered.length === 0 && (
            <li className="empty"><h3>{works.length ? "No works match" : "Add your first work"}</h3><p className="muted">{works.length ? "Try a different search or filter." : "It will appear on your Work page once it’s published."}</p></li>
          )}
          {filtered.map((w) => (
            <li key={w.id} className={`row ${overId === w.id ? "over" : ""} ${w.published ? "" : "draft"}`}
              draggable={canDrag} onDragStart={() => (dragId.current = w.id)} onDragOver={(e) => { if (canDrag) { e.preventDefault(); setOverId(w.id) } }}
              onDragLeave={() => setOverId((o) => (o === w.id ? null : o))} onDrop={() => drop(w)} onDragEnd={() => { dragId.current = null; setOverId(null) }}>
              <span className={`grip ${canDrag ? "" : "off"}`} aria-hidden="true">⋮⋮</span>
              <Thumb work={w} />
              <div className="r-main">
                <p className="r-title">{w.title}</p>
                <p className="muted r-sub">{w.client || "No client"} · {formatDate(w.date) || "No date"}</p>
              </div>
              <div className="r-tags">{w.categories.map((c) => <span key={c} className="chip">{categoryLabel(c)}</span>)}</div>
              <button className={`star ${w.featured ? "on" : ""}`} onClick={() => patch(w, { featured: !w.featured })} aria-pressed={w.featured} title={w.featured ? "Featured on home" : "Feature on home"} aria-label="Toggle featured">
                <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3.5l2.6 5.4 5.9.8-4.3 4.1 1 5.9L12 16.9 6.8 19.7l1-5.9L3.5 9.7l5.9-.8z" fill={w.featured ? "currentColor" : "none"} stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" /></svg>
              </button>
              <button className={`switch ${w.published ? "on" : ""}`} role="switch" aria-checked={w.published} onClick={() => patch(w, { published: !w.published })} aria-label={w.published ? "Published" : "Draft"}><i /><span>{w.published ? "Live" : "Draft"}</span></button>
              <div className="r-act">
                <button className="btn ghost sm" onClick={() => setEditing(w)}>Edit</button>
                <button className="btn danger sm" onClick={() => setDel(w)}>Delete</button>
              </div>
            </li>
          ))}
        </ul>
      </main>

      {editing && (
        <Editor work={editing === "new" ? null : editing} count={works.length} onClose={() => setEditing(null)}
          onSaved={(msg) => { setEditing(null); toast(msg); load() }} onError={(m) => toast(m, true)} />
      )}

      {del && (
        <div className="modal" role="alertdialog" aria-modal="true" aria-labelledby="dt">
          <div className="modal-scrim" onClick={() => setDel(null)} />
          <div className="modal-card">
            <h3 id="dt">Delete “{del.title}”?</h3>
            <p className="muted">This removes it from your site and can’t be undone.</p>
            <div className="modal-act"><button className="btn ghost" onClick={() => setDel(null)} autoFocus>Cancel</button><button className="btn danger solid" onClick={confirmDelete}>Delete work</button></div>
          </div>
        </div>
      )}

      <div className="toasts" aria-live="polite">{toasts.map((t) => <p key={t.id} className={`toast ${t.bad ? "bad" : ""}`}>{t.msg}</p>)}</div>
    </div>
  );
}
