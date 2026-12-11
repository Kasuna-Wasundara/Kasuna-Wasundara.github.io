import {
  createContext, useCallback, useContext, useEffect, useLayoutEffect, useRef, useState, type ReactNode,
} from "react";
import { createPortal } from "react-dom";
import { categoryLabel, formatDate, type Work } from "@portfolio/shared";
import { WorkArt } from "./WorkArt";
import { useWorks } from "../data";
import { lockScroll, reduceMotion, unlockScroll } from "../motion/lenis";

const IO = "cubic-bezier(.55,.02,.18,1)"; // soft start, long gentle landing
const OUT = "cubic-bezier(.16,1,.3,1)";

interface State { work: Work; list: Work[] }
interface Ctx { open: (work: Work, list: Work[], el: HTMLElement | null) => void }
const ProjectCtx = createContext<Ctx>({ open: () => {} });
export const useProject = () => useContext(ProjectCtx);

export function ProjectProvider({ children }: { children: ReactNode }) {
  const [st, setSt] = useState<State | null>(null);
  const src = useRef<HTMLElement | null>(null);
  const open = useCallback<Ctx["open"]>((work, list, el) => { src.current = el; setSt({ work, list }) }, []);
  const { works, loading } = useWorks();
  const deep = useRef(false);

  // ?p=slug deep link
  useEffect(() => {
    if (loading || deep.current) return;
    deep.current = true;
    const slug = new URLSearchParams(location.search).get("p");
    const w = slug && works.find((x) => x.slug === slug);
    if (w) open(w, works, null);
  }, [loading, works, open]);

  return (
    <ProjectCtx.Provider value={{ open }}>
      {children}
      {st && createPortal(<Modal st={st} setSt={setSt} srcRef={src} />, document.body)}
    </ProjectCtx.Provider>
  );
}

function embed(url: string | null) {
  if (!url) return null;
  const yt = url.match(/(?:youtu\.be\/|youtube\.com\/(?:watch\?v=|embed\/|shorts\/))([\w-]{6,})/);
  if (yt) return { kind: "iframe" as const, src: `https://www.youtube-nocookie.com/embed/${yt[1]}?autoplay=1&rel=0` };
  const vm = url.match(/vimeo\.com\/(?:video\/)?(\d+)/);
  if (vm) return { kind: "iframe" as const, src: `https://player.vimeo.com/video/${vm[1]}?autoplay=1` };
  return { kind: "video" as const, src: url };
}

function Modal({ st, setSt, srcRef }: { st: State; setSt: (s: State | null) => void; srcRef: React.MutableRefObject<HTMLElement | null> }) {
  const { work, list } = st;
  const rootRef = useRef<HTMLDivElement>(null);
  const scrimRef = useRef<HTMLDivElement>(null);
  const dialogRef = useRef<HTMLDivElement>(null);
  const mediaRef = useRef<HTMLDivElement>(null);
  const ghostRef = useRef<HTMLElement | null>(null);
  const closing = useRef(false);
  const workRef = useRef(work);
  workRef.current = work;
  const [shot, setShot] = useState(0);
  const [playing, setPlaying] = useState(false);

  const idx = list.findIndex((w) => w.id === work.id);
  const frames = [work.cover_url, ...work.gallery].filter(Boolean) as string[];
  const media = embed(work.video_url);

  const details = () => Array.from(dialogRef.current?.querySelectorAll<HTMLElement>(".dt") ?? []);

  // opening: the tile's art morphs into the media panel
  useLayoutEffect(() => {
    lockScroll();
    const root = rootRef.current!, dialog = dialogRef.current!, panel = mediaRef.current!;
    const tile = srcRef.current;
    const art = tile?.querySelector<HTMLElement>(".art");
    const quick = reduceMotion() || !dialog.animate;
    requestAnimationFrame(() => root.classList.add("on"));
    if (!quick) {
      dialog.animate([{ opacity: 0, transform: "scale(.965)" }, { opacity: 1, transform: "none" }], { duration: 700, delay: 160, easing: OUT, fill: "backwards" });
      details().forEach((el, i) =>
        el.animate([{ opacity: 0, transform: "translateY(12px)" }, { opacity: 1, transform: "none" }], { duration: 800, delay: 380 + i * 70, easing: OUT, fill: "backwards" }));
    }
    if (tile && art && !quick) {
      const from = tile.getBoundingClientRect(), to = panel.getBoundingClientRect();
      const g = art.cloneNode(true) as HTMLElement;
      g.className += " ghost";
      Object.assign(g.style, { position: "fixed", zIndex: "310", margin: "0", overflow: "hidden", pointerEvents: "none", willChange: "left, top, width, height",
        left: from.left + "px", top: from.top + "px", width: from.width + "px", height: from.height + "px" });
      document.body.appendChild(g);
      ghostRef.current = g;
      tile.style.visibility = "hidden";
      panel.style.visibility = "hidden";
      const r0 = getComputedStyle(tile).borderRadius, r1 = getComputedStyle(panel).borderRadius;
      g.animate(
        [{ left: from.left + "px", top: from.top + "px", width: from.width + "px", height: from.height + "px", borderRadius: r0 },
         { left: to.left + "px", top: to.top + "px", width: to.width + "px", height: to.height + "px", borderRadius: r1 }],
        { duration: 860, easing: IO, fill: "forwards" },
      ).finished.then(() => { panel.style.visibility = ""; g.remove(); ghostRef.current = null }).catch(() => {});
    }
    return () => {
      unlockScroll();
      ghostRef.current?.remove(); ghostRef.current = null;
      panel.style.visibility = "";
      document.querySelectorAll<HTMLElement>(`[data-work-id]`).forEach((t) => (t.style.visibility = ""));
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // keep ?p= in sync
  useEffect(() => {
    const u = new URL(location.href);
    u.searchParams.set("p", work.slug);
    history.replaceState(history.state, "", u);
    setShot(0); setPlaying(false);
    return () => {
      const c = new URL(location.href);
      c.searchParams.delete("p");
      history.replaceState(history.state, "", c);
    };
  }, [work.slug]);

  const close = useCallback(() => {
    if (closing.current) return;
    closing.current = true;
    const root = rootRef.current!, dialog = dialogRef.current!, panel = mediaRef.current!;
    const tile = document.querySelector<HTMLElement>(`[data-work-id="${workRef.current.id}"]`);
    const inView = tile && (() => { const r = tile.getBoundingClientRect(); return r.bottom > 0 && r.top < innerHeight })();
    root.classList.remove("on");
    const done = () => setSt(null);
    if (reduceMotion() || !dialog.animate) { done(); return }
    dialog.animate([{ opacity: 1, transform: "none" }, { opacity: 0, transform: "scale(.97)" }], { duration: 480, easing: OUT, fill: "forwards" });
    const art = panel.querySelector<HTMLElement>(".art");
    if (tile && inView && art) {
      const from = panel.getBoundingClientRect(), to = tile.getBoundingClientRect();
      const g = art.cloneNode(true) as HTMLElement;
      g.className += " ghost";
      Object.assign(g.style, { position: "fixed", zIndex: "310", margin: "0", overflow: "hidden", pointerEvents: "none", willChange: "left, top, width, height",
        left: from.left + "px", top: from.top + "px", width: from.width + "px", height: from.height + "px" });
      document.body.appendChild(g);
      ghostRef.current = g;
      tile.style.visibility = "hidden";
      panel.style.visibility = "hidden";
      g.animate(
        [{ left: from.left + "px", top: from.top + "px", width: from.width + "px", height: from.height + "px", borderRadius: getComputedStyle(panel).borderRadius },
         { left: to.left + "px", top: to.top + "px", width: to.width + "px", height: to.height + "px", borderRadius: getComputedStyle(tile).borderRadius }],
        { duration: 700, easing: IO, fill: "forwards" },
      ).finished.then(() => { tile.style.visibility = ""; g.remove(); ghostRef.current = null; done() }).catch(done);
    } else setTimeout(done, 480);
  }, [setSt]);

  const go = (d: number) => {
    const n = list[(idx + d + list.length) % list.length];
    if (n) setSt({ work: n, list });
  };

  // esc, arrows, focus trap
  useEffect(() => {
    const prev = document.activeElement as HTMLElement | null;
    dialogRef.current?.querySelector<HTMLElement>(".pm-close")?.focus();
    const k = (e: KeyboardEvent) => {
      if (e.key === "Escape") close();
      else if (e.key === "ArrowRight" && list.length > 1) go(1);
      else if (e.key === "ArrowLeft" && list.length > 1) go(-1);
      else if (e.key === "Tab") {
        const f = dialogRef.current?.querySelectorAll<HTMLElement>("button, a[href]");
        if (!f?.length) return;
        const first = f[0], last = f[f.length - 1];
        if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus() }
        else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus() }
      }
    };
    addEventListener("keydown", k);
    return () => { removeEventListener("keydown", k); prev?.focus?.() };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [close, idx, list]);

  // swipe down to close (touch)
  const ty = useRef<number | null>(null);
  const onTouchStart = (e: React.TouchEvent) => { ty.current = dialogRef.current && dialogRef.current.scrollTop <= 0 ? e.touches[0].clientY : null };
  const onTouchEnd = (e: React.TouchEvent) => {
    if (ty.current != null && e.changedTouches[0].clientY - ty.current > 110) close();
    ty.current = null;
  };

  const cover = frames[shot];
  return (
    <div ref={rootRef} className="pm" role="dialog" aria-modal="true" aria-label={work.title}>
      <div ref={scrimRef} className="pm-scrim" onClick={close} />
      <div ref={dialogRef} className="pm-dialog" onTouchStart={onTouchStart} onTouchEnd={onTouchEnd}>
        <div className="pm-left">
          <div ref={mediaRef} className="pm-media">
            {playing && media ? (
              media.kind === "iframe"
                ? <iframe src={media.src} title={work.title} allow="autoplay; fullscreen; picture-in-picture" allowFullScreen />
                : <video src={media.src} controls autoPlay playsInline />
            ) : (
              <>
                <WorkArt key={work.id + shot} work={shot > 0 || (work.cover_url == null && cover) ? { ...work, cover_url: cover ?? null } : work} eager />
                {media && (
                  <button className="pm-play" onClick={() => setPlaying(true)} aria-label="Play video"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5.5v13l11-6.5z" fill="currentColor" /></svg></button>
                )}
              </>
            )}
          </div>
          {frames.length > 1 && (
            <div className="pm-thumbs dt">
              {frames.map((f, i) => (
                <button key={f} className={i === shot ? "on" : ""} onClick={() => { setShot(i); setPlaying(false) }} aria-label={`Image ${i + 1}`}><img src={f} alt="" /></button>
              ))}
            </div>
          )}
        </div>
        <div className="pm-info" key={work.id}>
          <div className="pm-top dt">
            <span className="tag">{work.categories.map(categoryLabel).join(" · ") || "Project"}</span>
            <button className="pm-close" onClick={close} aria-label="Close project"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" fill="none" /></svg></button>
          </div>
          <h3 className="pm-title dt">{work.title}</h3>
          <p className="pm-desc dt">{work.description || "Details coming soon."}</p>
          {work.tools.length > 0 && (
            <ul className="pm-tools dt">{work.tools.map((t) => <li key={t}>{t}</li>)}</ul>
          )}
          <div className="pm-meta dt">
            <div><p>Client</p><p>{work.client || "None listed"}</p></div>
            <div><p>Date</p><p>{formatDate(work.date) || "None listed"}</p></div>
          </div>
          <div className="pm-foot dt">
            {work.link_url && <a className="pm-link" href={work.link_url} target="_blank" rel="noopener noreferrer">View live project</a>}
            {list.length > 1 && (
              <div className="pm-nav">
                <button onClick={() => go(-1)} aria-label="Previous project"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5l-7 7 7 7" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" fill="none" /></svg></button>
                <span>{idx + 1} / {list.length}</span>
                <button onClick={() => go(1)} aria-label="Next project"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 5l7 7-7 7" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" fill="none" /></svg></button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
