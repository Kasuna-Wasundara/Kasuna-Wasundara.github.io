import { useEffect, useRef } from "react";
import { Reveal } from "../motion/reveal";
import { gsap, reduceMotion } from "../motion/lenis";

const EDU = [
  { n: "9A", status: "Completed", t: "G.C.E. Ordinary Level", d: "Passed with 9 Distinctions.", c: "#33407a" },
  { n: "A/L", status: "Ongoing", t: "G.C.E. Advanced Level", d: "Physical Science stream.", c: "#c4553b" },
];

const ACH = [
  { when: "Current role", t: "Director,", a: "TV Kingswood", d: "Leading TV Kingswood at Kingswood Media Network, including live broadcasting.", org: "Kingswood Media Network" },
  { when: "Current role", t: "Editor,", a: "Kingswood Astronomical Society", d: "Editing and visual work for the society.", org: "Kingswood College" },
  { when: "2026", t: "Aswanna’26", a: "media", d: "Edited the official trailer and designed the poster campaign.", org: "Kingswood College" },
  { when: "Design", t: "Media Network", a: "website", d: "Designed the graphics for the network’s website.", org: "Kingswood Media Network" },
];

export function Qualifications() {
  const root = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (reduceMotion()) return;
    const ctx = gsap.context(() => {
      gsap.fromTo(".tl-line i", { scaleY: 0 }, {
        scaleY: 1, ease: "none", transformOrigin: "top",
        scrollTrigger: { trigger: ".tl", start: "top 70%", end: "bottom 60%", scrub: 0.6 },
      });
    }, root);
    return () => ctx.revert();
  }, []);

  return (
    <div ref={root}>
      <section className="page q-top">
        <div className="wrap">
          <Reveal as="h1" className="h2">Qualifi<span className="serif">cations</span></Reveal>
          <Reveal as="p" className="lede" delay={0.06}>Where I’ve studied, and what I’ve taken on along the way.</Reveal>
        </div>
      </section>

      <section className="paper">
        <div className="grain" />
        <div className="wrap">
          <Reveal as="p" className="kicker dark">Education</Reveal>
          <div className="edu">
            {EDU.map((e, i) => (
              <Reveal key={e.t} className="edu-card" delay={i * 0.1} style={{ "--ac": e.c } as React.CSSProperties}>
                <span className="edu-n" aria-hidden="true">{e.n}</span>
                <p className="edu-s">{e.status === "Ongoing" && <i className="pulse" />}{e.status}</p>
                <h3>{e.t}</h3>
                <p>{e.d}</p>
              </Reveal>
            ))}
          </div>

          <Reveal as="p" className="kicker dark" style={{ marginTop: "clamp(3.5rem,8vw,6rem)" }}>Achievements and roles</Reveal>
          <div className="tl">
            <div className="tl-line" aria-hidden="true"><i /></div>
            <ol className="ach">
              {ACH.map((a, i) => (
                <Reveal as="li" key={a.t + a.a} className="ach-row" delay={0.04}>
                  <span className="ach-when">{a.when}</span>
                  <div className="ach-main">
                    <h3>{a.t} <span className="serif">{a.a}</span></h3>
                    <p>{a.d}</p>
                  </div>
                  <span className="ach-org">{a.org}</span>
                  <span className="ach-i" aria-hidden="true">{String(i + 1).padStart(2, "0")}</span>
                </Reveal>
              ))}
            </ol>
          </div>
        </div>
      </section>
    </div>
  );
}

