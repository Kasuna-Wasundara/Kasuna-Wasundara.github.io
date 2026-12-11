import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { useLocation } from "react-router-dom";
import { TLink } from "../motion/transition";
import { lockScroll, unlockScroll } from "../motion/lenis";

const LINKS = [
  { to: "/work", label: "Work" },
  { to: "/about", label: "About" },
  { to: "/qualifications", label: "Qualifications" },
];

export function Nav() {
  const { pathname } = useLocation();
  const activeIdx = LINKS.findIndex((l) => l.to === pathname); // route only, never scroll position
  const navRef = useRef<HTMLElement>(null);
  const ulRef = useRef<HTMLUListElement>(null);
  const bubRef = useRef<HTMLLIElement>(null);
  const shown = useRef(false);
  const hovering = useRef(false);
  const [open, setOpen] = useState(false);

  const place = useCallback((a: HTMLElement | null, instant = false) => {
    const b = bubRef.current;
    if (!b) return;
    if (!a) { b.style.opacity = "0"; shown.current = false; return; }
    if (instant) b.style.transition = "none";
    b.style.width = a.offsetWidth + "px";
    b.style.height = a.offsetHeight + "px";
    b.style.transform = `translate(${a.offsetLeft}px,${a.offsetTop}px)`;
    b.style.opacity = "1";
    if (instant) { void b.offsetWidth; b.style.transition = "" }
    shown.current = true;
  }, []);

  const rest = useCallback(() => {
    hovering.current = false;
    const a = activeIdx >= 0 ? ulRef.current?.querySelectorAll<HTMLElement>("a")[activeIdx] ?? null : null;
    place(a, !shown.current);
  }, [activeIdx, place]);

  useLayoutEffect(() => { rest() }, [rest]);
  useEffect(() => {
    const on = () => { if (!hovering.current) rest() };
    addEventListener("resize", on);
    document.fonts?.ready.then(on);
    return () => removeEventListener("resize", on);
  }, [rest]);

  // frosted pill after the first scroll, hide on sustained scroll down, reveal on scroll up
  useEffect(() => {
    const nav = navRef.current!;
    let lastY = scrollY, up = 0, down = 0, lastUp = 0;
    const onScroll = () => {
      const y = scrollY;
      nav.classList.toggle("scrolled", y > 8);
      if (y > lastY) {
        down += y - lastY; up = 0;
        if (down > 40 && y > innerHeight * 0.6 && Date.now() - lastUp > 700) nav.classList.add("hide");
      } else if (y < lastY) {
        up += lastY - y; down = 0; lastUp = Date.now();
        if (up > 4 || y < innerHeight * 0.6) nav.classList.remove("hide");
      }
      lastY = y;
    };
    onScroll();
    addEventListener("scroll", onScroll, { passive: true });
    return () => removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => { setOpen(false); navRef.current?.classList.remove("hide") }, [pathname]);
  useEffect(() => {
    open ? lockScroll() : unlockScroll();
    const k = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    addEventListener("keydown", k);
    return () => removeEventListener("keydown", k);
  }, [open]);

  return (
    <>
      <nav ref={navRef} className="nav">
        <div className="pill">
          <TLink className="logo" to="/" aria-label="Kasuna Wasundara, home"><span>Kasuna</span><span>Wasundara</span></TLink>
          <ul ref={ulRef} onMouseLeave={rest} onBlur={rest}>
            <li ref={bubRef} className="bubble" aria-hidden="true" />
            {LINKS.map((l, i) => (
              <li key={l.to}>
                <TLink
                  to={l.to}
                  className={i === activeIdx ? "active" : ""}
                  aria-current={i === activeIdx ? "page" : undefined}
                  onMouseEnter={(e) => { hovering.current = true; place(e.currentTarget, !shown.current) }}
                  onFocus={(e) => { hovering.current = true; place(e.currentTarget, !shown.current) }}
                >{l.label}</TLink>
              </li>
            ))}
          </ul>
          <button className="burger" aria-label="Open menu" aria-expanded={open} onClick={() => setOpen(true)}><span /><span /></button>
        </div>
      </nav>
      <div className={`side ${open ? "open" : ""}`} aria-hidden={!open}>
        <div className="scrim" onClick={() => setOpen(false)} />
        <div className="panel" role="dialog" aria-label="Menu">
          <button className="x" aria-label="Close menu" onClick={() => setOpen(false)} />
          {LINKS.map((l, i) => (
            <TLink key={l.to} to={l.to} className={i === activeIdx ? "active" : ""} style={{ "--i": i } as React.CSSProperties}>{l.label}</TLink>
          ))}
        </div>
      </div>
    </>
  );
}
