import { createContext, useCallback, useContext, useEffect, useRef, type ReactNode, type MouseEvent } from "react";
import { Link, useLocation, useNavigate, type LinkProps } from "react-router-dom";
import { reduceMotion, scrollTop, ScrollTrigger } from "./lenis";

const IO = "cubic-bezier(.7,0,.2,1)";
const Ctx = createContext<(to: string) => void>(() => {});

export function TransitionProvider({ children }: { children: ReactNode }) {
  const navigate = useNavigate();
  const loc = useLocation();
  const curtain = useRef<HTMLDivElement>(null);
  const busy = useRef(false);
  const first = useRef(true);

  const go = useCallback((to: string) => {
    if (busy.current) return;
    const [path, hash] = to.split("#");
    if ((path || loc.pathname) === loc.pathname && !hash) { scrollTop(false); return; }
    const el = curtain.current;
    if (!el || reduceMotion() || !el.animate) { navigate(to); scrollTop(); return; }
    busy.current = true;
    el.style.visibility = "visible";
    el.animate([{ transform: "translateY(100%)" }, { transform: "translateY(0)" }], { duration: 520, easing: IO, fill: "forwards" })
      .finished.then(() => {
        navigate(to);
        scrollTop();
        // let React paint the new page under the curtain before lifting it
        return new Promise<void>((r) => setTimeout(r, 140));
      })
      .then(() => {
        ScrollTrigger.refresh();
        return el.animate([{ transform: "translateY(0)" }, { transform: "translateY(-100%)" }], { duration: 640, easing: IO, fill: "forwards" }).finished;
      })
      .then(() => { el.style.visibility = "hidden"; busy.current = false; });
  }, [navigate, loc.pathname]);

  // back/forward: no curtain, just reset scroll
  useEffect(() => {
    if (first.current) { first.current = false; return; }
    if (!busy.current) { scrollTop(); ScrollTrigger.refresh(); }
  }, [loc.pathname]);

  return (
    <Ctx.Provider value={go}>
      {children}
      <div ref={curtain} className="curtain" aria-hidden="true"><div className="grain" /></div>
    </Ctx.Provider>
  );
}

export const useGo = () => useContext(Ctx);

export function TLink({ to, onClick, ...rest }: LinkProps & { to: string }) {
  const go = useGo();
  const handle = (e: MouseEvent<HTMLAnchorElement>) => {
    onClick?.(e);
    if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    e.preventDefault();
    go(to);
  };
  return <Link to={to} onClick={handle} {...rest} />;
}
