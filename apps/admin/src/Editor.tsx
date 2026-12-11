import { useEffect, useRef, useState, type DragEvent, type FormEvent, type KeyboardEvent } from "react";
import { CATEGORIES, slugify, type Category, type Work, type WorkInput } from "@portfolio/shared";
import { saveWork, upload } from "./api";
import { Thumb } from "./Thumb";

const empty = (sort: number): WorkInput => ({
  slug: "", title: "", description: "", client: "", date: null, categories: [], tools: [], cover_url: null, gallery: [],
  video_url: null, link_url: null, size: "md", art: "a1", featured: false, published: true, sort,
});

export function Editor({ work, count, onClose, onSaved, onError }: {
  work: Work | null; count: number; onClose: () => void; onSaved: (msg: string) => void; onError: (m: string) => void;
}) {
  const [f, setF] = useState<WorkInput>(() => (work ? { ...work } : empty(count + 1)));
  const [slugTouched, setSlugTouched] = useState(Boolean(work));
  const [tool, setTool] = useState("");
  const [busy, setBusy] = useState(false);
  const [up, setUp] = useState(false);
  const [errs, setErrs] = useState<Record<string, string>>({});
  const [drag, setDrag] = useState(false);
  const first = useRef<HTMLInputElement>(null);
  const set = <K extends keyof WorkInput>(k: K, v: WorkInput[K]) => { setF((p) => ({ ...p, [k]: v })); setErrs((e) => ({ ...e, [k]: "" })) };

  useEffect(() => {
    first.current?.focus();
    const k = (e: globalThis.KeyboardEvent) => e.key === "Escape" && onClose();
    addEventListener("keydown", k);
    document.body.style.overflow = "hidden";
    return () => { removeEventListener("keydown", k); document.body.style.overflow = "" };
  }, [onClose]);

  const addTool = () => {
    const t = tool.trim().replace(/,$/, "");
    if (t && !f.tools.includes(t)) set("tools", [...f.tools, t]);
    setTool("");
  };
  const toolKey = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter" || e.key === ",") { e.preventDefault(); addTool() }
    else if (e.key === "Backspace" && !tool && f.tools.length) set("tools", f.tools.slice(0, -1));
  };

  const doUpload = async (files: FileList | File[], kind: "cover" | "gallery") => {
    const list = Array.from(files).filter((x) => x.type.startsWith("image/"));
    if (!list.length) { onError("Choose image files (JPG, PNG, WebP or GIF)."); return }
    if (list.some((x) => x.size > 8 * 1024 * 1024)) { onError("Images must be under 8 MB."); return }
    setUp(true);
    try {
      const urls: string[] = [];
      for (const file of kind === "cover" ? list.slice(0, 1) : list) urls.push(await upload(file));
      if (kind === "cover") set("cover_url", urls[0]); else set("gallery", [...f.gallery, ...urls]);
    } catch (e) { onError(e instanceof Error ? e.message : "Upload failed.") }
    setUp(false);
  };
  const onDrop = (e: DragEvent) => { e.preventDefault(); setDrag(false); if (e.dataTransfer.files.length) doUpload(e.dataTransfer.files, "cover") };

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    const er: Record<string, string> = {};
    if (!f.title.trim()) er.title = "Enter a title.";
    if (!f.slug.trim()) er.slug = "Enter a slug.";
    for (const k of ["video_url", "link_url"] as const) {
      const v = f[k]?.trim();
      if (v && !/^https?:\/\//i.test(v)) er[k] = "Start the address with https://";
    }
    setErrs(er);
    if (Object.keys(er).length) return;
    setBusy(true);
    try {
      await saveWork({
        ...f, id: work?.id, title: f.title.trim(), slug: slugify(f.slug), description: f.description.trim(), client: f.client.trim(),
        video_url: f.video_url?.trim() || null, link_url: f.link_url?.trim() || null, date: f.date || null,
      });
      onSaved(work ? "Changes saved" : "Work added");
    } catch (x) { onError(x instanceof Error ? x.message : "Couldn’t save."); setBusy(false) }
  };

  const toggleCat = (c: Category) => set("categories", f.categories.includes(c) ? f.categories.filter((x) => x !== c) : [...f.categories, c]);

  return (
    <div className="drawer">
      <div className="drawer-scrim" onClick={onClose} />
      <form className="drawer-panel" onSubmit={submit} noValidate aria-label={work ? "Edit work" : "New work"}>
        <div className="drawer-head">
          <h2>{work ? "Edit work" : "New work"}</h2>
          <button type="button" className="btn ghost sm" onClick={onClose}>Close</button>
        </div>
        <div className="drawer-body">
          <div className="preview">
            <Thumb work={f} large />
            <div><p className="r-title">{f.title || "Untitled work"}</p><p className="muted r-sub">{f.client || "Client"} · {f.date || "Date"}</p></div>
          </div>

          <label>Title
            <input ref={first} value={f.title} onChange={(e) => { set("title", e.target.value); if (!slugTouched) set("slug", slugify(e.target.value)) }} aria-invalid={!!errs.title} />
            {errs.title && <span className="err">{errs.title}</span>}
          </label>
          <label><span>Slug <span className="muted">(used in the project link)</span></span>
            <input value={f.slug} onChange={(e) => { setSlugTouched(true); set("slug", slugify(e.target.value)) }} aria-invalid={!!errs.slug} />
            {errs.slug && <span className="err">{errs.slug}</span>}
          </label>
          <label>Description
            <textarea rows={5} value={f.description} onChange={(e) => set("description", e.target.value)} placeholder="What was the brief, and what did you deliver?" />
          </label>
          <div className="two">
            <label>Client<input value={f.client} onChange={(e) => set("client", e.target.value)} /></label>
            <label>Date<input type="date" value={f.date ?? ""} onChange={(e) => set("date", e.target.value || null)} /></label>
          </div>

          <fieldset><legend>Categories</legend>
            <div className="checks">{CATEGORIES.map((c) => (
              <label key={c.id} className="check"><input type="checkbox" checked={f.categories.includes(c.id)} onChange={() => toggleCat(c.id)} />{c.label}</label>
            ))}</div>
          </fieldset>

          <label>Tools used
            <div className="chips">
              {f.tools.map((t) => <span key={t} className="chip x">{t}<button type="button" aria-label={`Remove ${t}`} onClick={() => set("tools", f.tools.filter((x) => x !== t))}>×</button></span>)}
              <input value={tool} onChange={(e) => setTool(e.target.value)} onKeyDown={toolKey} onBlur={addTool} placeholder={f.tools.length ? "" : "Type a tool and press Enter"} />
            </div>
          </label>

          <fieldset><legend>Cover image</legend>
            <div className={`drop ${drag ? "on" : ""}`} onDragOver={(e) => { e.preventDefault(); setDrag(true) }} onDragLeave={() => setDrag(false)} onDrop={onDrop}>
              {f.cover_url ? (
                <div className="cover-has"><img src={f.cover_url} alt="" /><button type="button" className="btn ghost sm" onClick={() => set("cover_url", null)}>Remove</button></div>
              ) : <p className="muted">{up ? "Uploading…" : "Drag an image here, or"}</p>}
              <label className="btn ghost sm file">Choose file<input type="file" accept="image/*" hidden onChange={(e) => e.target.files && doUpload(e.target.files, "cover")} /></label>
            </div>
            {!f.cover_url && (
              <label className="inline">Placeholder art until you add one
                <select value={f.art ?? "a1"} onChange={(e) => set("art", e.target.value as WorkInput["art"])}>
                  <option value="a1">Layout</option><option value="a2">Video frame</option><option value="a3">Poster</option><option value="a4">Bars</option>
                </select>
              </label>
            )}
          </fieldset>

          <fieldset><legend>Gallery</legend>
            <div className="gal">
              {f.gallery.map((g) => <div key={g} className="gal-i"><img src={g} alt="" /><button type="button" aria-label="Remove image" onClick={() => set("gallery", f.gallery.filter((x) => x !== g))}>×</button></div>)}
              <label className="gal-add">+<input type="file" accept="image/*" multiple hidden onChange={(e) => e.target.files && doUpload(e.target.files, "gallery")} /></label>
            </div>
          </fieldset>

          <label><span>Video link <span className="muted">(YouTube, Vimeo or a direct file)</span></span>
            <input value={f.video_url ?? ""} onChange={(e) => set("video_url", e.target.value || null)} placeholder="https://" aria-invalid={!!errs.video_url} />
            {errs.video_url && <span className="err">{errs.video_url}</span>}
          </label>
          <label>Project link
            <input value={f.link_url ?? ""} onChange={(e) => set("link_url", e.target.value || null)} placeholder="https://" aria-invalid={!!errs.link_url} />
            {errs.link_url && <span className="err">{errs.link_url}</span>}
          </label>
          <label>Tile size on the Work page
            <select value={f.size} onChange={(e) => set("size", e.target.value as WorkInput["size"])}>
              <option value="sm">Small (one third)</option><option value="md">Medium (half)</option><option value="lg">Large (two thirds)</option>
            </select>
          </label>
          <div className="checks">
            <label className="check"><input type="checkbox" checked={f.published} onChange={(e) => set("published", e.target.checked)} />Published</label>
            <label className="check"><input type="checkbox" checked={f.featured} onChange={(e) => set("featured", e.target.checked)} />Featured on the home page</label>
          </div>
        </div>
        <div className="drawer-foot">
          <button type="button" className="btn ghost" onClick={onClose}>Cancel</button>
          <button className="btn primary" disabled={busy || up}>{busy ? "Saving…" : work ? "Save changes" : "Add work"}</button>
        </div>
      </form>
    </div>
  );
}

