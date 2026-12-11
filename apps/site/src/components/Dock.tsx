import { useRef } from "react";
import { siBlender, siDavinciresolve } from "simple-icons";

type Tool = { name: string; bg: string; node: React.ReactNode };
const txt = (t: string, color: string) => <b style={{ color }}>{t}</b>;
const glyph = (path: string, color: string) => (
  <svg viewBox="0 0 24 24" width="30" height="30" aria-hidden="true"><path d={path} fill={color} /></svg>
);

const TOOLS: Tool[] = [
  { name: "Photoshop", bg: "#001e36", node: txt("Ps", "#31a8ff") },
  { name: "Illustrator", bg: "#330000", node: txt("Ai", "#ff9a00") },
  { name: "Premiere Pro", bg: "#00005b", node: txt("Pr", "#9999ff") },
  { name: "After Effects", bg: "#00005b", node: txt("Ae", "#9999ff") },
  { name: "Lightroom", bg: "#001e36", node: txt("Lr", "#31a8ff") },
  {
    name: "Figma", bg: "#1e1e1e",
    node: (
      <svg width="20" height="30" viewBox="0 0 38 57" aria-hidden="true">
        <path d="M19 28.5a9.5 9.5 0 1 1 19 0 9.5 9.5 0 0 1-19 0z" fill="#1abcfe" />
        <path d="M0 47.5A9.5 9.5 0 0 1 9.5 38H19v9.5a9.5 9.5 0 1 1-19 0z" fill="#0acf83" />
        <path d="M19 0v19h9.5a9.5 9.5 0 1 0 0-19H19z" fill="#ff7262" />
        <path d="M0 9.5A9.5 9.5 0 0 0 9.5 19H19V0H9.5A9.5 9.5 0 0 0 0 9.5z" fill="#f24e1e" />
        <path d="M0 28.5A9.5 9.5 0 0 0 9.5 38H19V19H9.5A9.5 9.5 0 0 0 0 28.5z" fill="#a259ff" />
      </svg>
    ),
  },
  { name: "DaVinci Resolve", bg: "#2a2a2e", node: glyph(siDavinciresolve.path, "#e8e8e8") },
  { name: "Blender", bg: "#e87d0d", node: glyph(siBlender.path, "#ffffff") },
  { name: "Canva", bg: "#00c4cc", node: txt("Ca", "#ffffff") },
];

export function Dock() {
  const ref = useRef<HTMLDivElement>(null);
  const move = (e: React.PointerEvent) => {
    ref.current?.querySelectorAll<HTMLElement>(".app").forEach((a) => {
      const r = a.getBoundingClientRect();
      const d = Math.abs(e.clientX - (r.left + r.width / 2));
      a.style.transform = `scale(${(1 + Math.max(0, 0.5 * (1 - d / 130))).toFixed(3)})`;
    });
  };
  const leave = () => ref.current?.querySelectorAll<HTMLElement>(".app").forEach((a) => (a.style.transform = ""));
  return (
    <div className="dock" ref={ref} onPointerMove={move} onPointerLeave={leave} role="list">
      {TOOLS.map((t) => (
        <div key={t.name} className="app" role="listitem" tabIndex={0} style={{ background: t.bg }} aria-label={t.name}>
          {t.node}
          <span className="lb">{t.name}</span>
        </div>
      ))}
    </div>
  );
}
