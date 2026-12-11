import { useEffect, useRef } from "react";
import { useWorks } from "../data";
import { Reveal } from "../motion/reveal";
import { TLink } from "../motion/transition";
import { gsap, ScrollTrigger, reduceMotion } from "../motion/lenis";
import { WorkTile } from "../components/WorkTile";
import { Dock } from "../components/Dock";

export function Home() {
  const hero = useRef<HTMLElement>(null);
  const { works } = useWorks();
  const featured = (works.some((w) => w.featured) ? works.filter((w) => w.featured) : works).slice(0, 6);

  useEffect(() => {
    if (reduceMotion()) return;
    const ctx = gsap.context(() => {
      gsap.to(".hero-copy", {
        yPercent: 12, opacity: 0.2, ease: "none",
        scrollTrigger: { trigger: hero.current, start: "top top", end: "bottom top", scrub: true },
      });
      gsap.to(".cue", {
        opacity: 0, ease: "none",
        scrollTrigger: { trigger: hero.current, start: "top top", end: "18% top", scrub: true },
      });
    }, hero);
    return () => ctx.revert();
  }, []);

  useEffect(() => { ScrollTrigger.refresh() }, [works.length]);

  return (
    <>
      <header className="hero" ref={hero}>
        <div className="grain" />
        <div className="wrap hero-copy">
          <Reveal className="ttl" delay={0.1}>
            <h1>
              <span>Innovative <i className="serif">ideas.</i></span>
              <span>Creative Visuals.</span>
            </h1>
            <div className="ttl-b" aria-hidden="true">
              <span>Innovative <i className="serif">ideas.</i></span>
              <span>Creative Visuals.</span>
            </div>
          </Reveal>
          <Reveal as="p" className="hero-sub" delay={0.35}>Graphic design, video editing and motion design.</Reveal>
        </div>
        <div className="cue" aria-hidden="true">
          <span>Scroll down</span>
          <div className="cue-line"><i /></div>
        </div>
      </header>

      <section id="intro" className="intro">
        <div className="wrap">
          <div className="intro-grid">
            <Reveal className="intro-label"><p>Introduction</p></Reveal>
            <div className="intro-body">
              <Reveal as="p" className="intro-lead">
                I’m Kasuna Wasundara, a student and creative designer passionate about bringing ideas to life through <span className="serif">visual storytelling.</span>
              </Reveal>
              <div className="intro-cols">
                <Reveal as="p" delay={0.08}>My interests span graphic design, video editing and motion design, where I enjoy experimenting with different visual styles and creating engaging experiences.</Reveal>
                <Reveal as="p" delay={0.16}>From school media projects to independent creative collaborations, I strive to make every project visually meaningful.</Reveal>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section id="features" className="features">
        <div className="wrap">
          <Reveal as="h2" className="h2">Features</Reveal>
          <div className="grid g3">
            {featured.map((w, i) => (
              <Reveal key={w.id} delay={i * 0.09} className="tile-wrap"><WorkTile work={w} list={featured} /></Reveal>
            ))}
          </div>
          <Reveal className="more" delay={0.1}><TLink className="btn-o" to="/work">See all work</TLink></Reveal>
        </div>
      </section>

      <section id="toolkit" className="toolkit">
        <div className="wrap">
          <Reveal as="h2" className="h2">Toolkit</Reveal>
          <Reveal as="p" className="lede" delay={0.08}>The apps behind every poster, cut and keyframe.</Reveal>
          <Reveal delay={0.16}><Dock /></Reveal>
        </div>
      </section>
    </>
  );
}

