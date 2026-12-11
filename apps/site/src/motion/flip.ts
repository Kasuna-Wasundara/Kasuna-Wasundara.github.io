import { reduceMotion } from "./lenis";

/** FLIP re-layout for the Work filter (ported from the original mockup). */
let pend: Animation[] = [];
let busy: number | undefined;

export function filterGrid(tiles: HTMLElement[], match: (t: HTMLElement) => boolean, relayout?: () => void) {
  clearTimeout(busy);
  pend.forEach((a) => a.cancel());
  pend = [];
  if (reduceMotion() || !tiles.length || !tiles[0].animate) {
    tiles.forEach((t) => (t.hidden = !match(t)));
    relayout?.();
    return;
  }
  const first = new Map<HTMLElement, DOMRect>();
  tiles.forEach((t) => { if (!t.hidden) first.set(t, t.getBoundingClientRect()) });
  const leaving = tiles.filter((t) => !t.hidden && !match(t));
  const apply = () => {
    pend.forEach((a) => a.cancel());
    pend = [];
    tiles.forEach((t) => (t.hidden = !match(t)));
    relayout?.();
    tiles.forEach((t) => {
      if (t.hidden) return;
      const a = first.get(t), b = t.getBoundingClientRect();
      const opt = { duration: 700, easing: "cubic-bezier(.22,1,.36,1)" };
      if (a) {
        const dx = a.left - b.left, dy = a.top - b.top, sx = a.width / b.width, sy = a.height / b.height;
        if (dx || dy || sx !== 1 || sy !== 1) {
          t.style.transformOrigin = "0 0";
          t.animate([{ transform: `translate(${dx}px,${dy}px) scale(${sx},${sy})` }, { transform: "none" }], opt);
        }
      } else {
        t.style.transformOrigin = "50% 50%";
        t.animate([{ opacity: 0, transform: "scale(.92)" }, { opacity: 1, transform: "none" }], opt);
      }
    });
  };
  if (leaving.length) {
    leaving.forEach((t) => {
      t.style.transformOrigin = "50% 50%";
      pend.push(t.animate([{ opacity: 1, transform: "scale(1)" }, { opacity: 0, transform: "scale(.94)" }], { duration: 220, easing: "ease", fill: "forwards" }));
    });
    busy = window.setTimeout(apply, 220);
  } else apply();
}
