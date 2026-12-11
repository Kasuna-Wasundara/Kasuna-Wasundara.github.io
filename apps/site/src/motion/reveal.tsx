import { useEffect, useRef, type ElementType, type ReactNode, type CSSProperties } from "react";

let io: IntersectionObserver | null = null;
function observer() {
  io ??= new IntersectionObserver(
    (entries) => entries.forEach((e) => { if (e.isIntersecting) { e.target.classList.add("in"); io!.unobserve(e.target) } }),
    { threshold: 0.12, rootMargin: "0px 0px -6% 0px" },
  );
  return io;
}

export function Reveal({ as: Tag = "div", delay = 0, className = "", children, style, ...rest }:
  { as?: ElementType; delay?: number; className?: string; children?: ReactNode; style?: CSSProperties } & Record<string, unknown>) {
  const ref = useRef<HTMLElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const o = observer();
    o.observe(el);
    return () => o.unobserve(el);
  }, []);
  return (
    <Tag ref={ref} className={`rv ${className}`} style={{ "--d": `${delay}s`, ...style } as CSSProperties} {...rest}>
      {children}
    </Tag>
  );
}
