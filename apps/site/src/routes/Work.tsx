import { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { packGrid } from "../motion/pack";
import { CATEGORIES } from "@portfolio/shared";
import { useWorks } from "../data";
import { Reveal } from "../motion/reveal";
import { filterGrid } from "../motion/flip";
import { WorkTile } from "../components/WorkTile";

export function Work() {
  const { works, loading } = useWorks();
  const [f, setF] = useState<string>("all");
  const grid = useRef<HTMLDivElement>(null);
  const counts = useMemo(() => {
    const c: Record<string, number> = { all: works.length };
    CATEGORIES.forEach((k) => (c[k.id] = works.filter((w) => w.categories.includes(k.id)).length));
    return c;
  }, [works]);

  const allTiles = () => Array.from(grid.current?.querySelectorAll<HTMLElement>(".tile-wrap") ?? []);
  const apply = (id: string) => {
    setF(id);
    filterGrid(allTiles(), (t) => id === "all" || (t.dataset.c ?? "").split(" ").includes(id), () => packGrid(allTiles()));
  };

  // pack on load and whenever the works or the breakpoint change
  useLayoutEffect(() => { packGrid(allTiles()) }, [works]);
  useEffect(() => {
    let t: number;
    const on = () => { clearTimeout(t); t = window.setTimeout(() => packGrid(allTiles()), 120) };
    addEventListener("resize", on);
    return () => { removeEventListener("resize", on); clearTimeout(t) };
  }, []);

  return (
    <section className="page">
      <div className="wrap">
        <Reveal as="h1" className="h2">All <span className="serif">work</span></Reveal>
        <Reveal as="p" className="lede" delay={0.06}>{loading ? "Loading projects" : `${works.length} projects across graphic design, video and motion.`}</Reveal>
        <Reveal className="filters" delay={0.12} role="group" aria-label="Filter projects">
          <button aria-pressed={f === "all"} onClick={() => apply("all")}>All <sup>{counts.all}</sup></button>
          {CATEGORIES.map((c) => (
            <button key={c.id} aria-pressed={f === c.id} onClick={() => apply(c.id)}>{c.label} <sup>{counts[c.id]}</sup></button>
          ))}
        </Reveal>
        <div className="grid" ref={grid}>
          {works.map((w, i) => (
            <div key={w.id} className={`tile-wrap sz-${w.size}`} data-c={w.categories.join(" ")} data-size={w.size}>
              <Reveal delay={Math.min(i, 6) * 0.07}><WorkTile work={w} list={works} /></Reveal>
            </div>
          ))}
        </div>
        {!loading && works.length === 0 && <p className="lede">No projects yet. Check back soon.</p>}
      </div>
    </section>
  );
}
