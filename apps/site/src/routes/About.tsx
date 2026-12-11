import { Reveal } from "../motion/reveal";

const FACTS = [
  { k: "Currently", v: "Director, TV Kingswood", s: "Leading live broadcasting at Kingswood Media Network." },
  { k: "Also", v: "Editor, Astronomical Society", s: "Editing and visual work for the Kingswood Astronomical Society." },
  { k: "Studying", v: "A/L Physical Science", s: "At Kingswood College, Kandy." },
];

const STORY = [
  { n: "01", t: "Posters for school societies", d: "It began at Kingswood College, where Kingswood Media Network introduced me to graphic design." },
  { n: "02", t: "Moving pictures", d: "Posters grew into video editing, motion design and live broadcasting." },
  { n: "03", t: "Beyond the school gates", d: "Today I take on independent creative collaborations alongside my school media work." },
];

const APPROACH = [
  { t: "Story first", d: "Every layout, cut and keyframe should say something before it looks like anything." },
  { t: "Look closely", d: "Small details in spacing, timing and colour are what make work feel finished." },
  { t: "Keep experimenting", d: "I try new styles and tools often, then keep what serves the idea." },
];

export function About() {
  return (
    <>
      <section className="page about-page">
        <div className="wrap">
          <Reveal as="h1" className="h2">About <span className="serif">me</span></Reveal>
          <div className="about2">
            <Reveal as="figure" className="fig" delay={0.05}>
              <div className="grain" />
              <svg viewBox="0 0 400 560" preserveAspectRatio="xMidYMid slice" role="img" aria-label="Abstract composition of a poster, a video frame and a motion curve">
                <defs>
                  <linearGradient id="gb" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#11100f" /><stop offset=".55" stopColor="#14162a" /><stop offset="1" stopColor="#33407A" /></linearGradient>
                  <pattern id="gp" width="40" height="40" patternUnits="userSpaceOnUse"><path d="M40 0H0V40" fill="none" stroke="#fff" strokeOpacity=".06" /></pattern>
                </defs>
                <rect width="400" height="560" fill="url(#gb)" /><rect width="400" height="560" fill="url(#gp)" />
                <g transform="rotate(-7 140 160)"><rect x="60" y="60" width="150" height="205" rx="10" fill="#FF9D85" /><circle cx="135" cy="140" r="38" fill="#11100f" fillOpacity=".88" /><rect x="82" y="205" width="86" height="8" rx="4" fill="#11100f" fillOpacity=".8" /><rect x="82" y="223" width="56" height="8" rx="4" fill="#11100f" fillOpacity=".45" /></g>
                <g transform="rotate(6 255 205)"><rect x="170" y="150" width="175" height="112" rx="12" fill="#fff" fillOpacity=".09" stroke="#fff" strokeOpacity=".4" /><circle cx="257" cy="206" r="24" fill="#fff" fillOpacity=".16" /><path d="M250 194l22 12-22 12z" fill="#fff" /></g>
                <path d="M30 336C100 270 150 372 220 312S330 268 372 322" fill="none" stroke="#fff" strokeOpacity=".5" strokeWidth="1.5" strokeDasharray="4 6" />
                <g fill="#161614" stroke="#fff" strokeOpacity=".7"><circle cx="30" cy="336" r="5" /><circle cx="220" cy="312" r="5" /><circle cx="372" cy="322" r="5" /></g>
                <circle r="7" fill="#FF9D85"><animateMotion dur="6s" repeatCount="indefinite" path="M30 336C100 270 150 372 220 312S330 268 372 322" /></circle>
                <rect x="30" y="386" width="340" height="2" rx="1" fill="#fff" fillOpacity=".3" />
                <rect x="30" y="384" width="3" height="128" rx="1.5" fill="#fff"><animate attributeName="x" values="30;366;30" dur="6s" repeatCount="indefinite" /></rect>
                <g transform="translate(30 400)">
                  <rect width="340" height="20" rx="6" fill="#fff" fillOpacity=".07" /><rect width="130" height="20" rx="6" fill="#FF9D85" /><rect x="140" width="90" height="20" rx="6" fill="#8A96FF" />
                  <rect y="32" width="340" height="20" rx="6" fill="#fff" fillOpacity=".07" /><rect x="60" y="32" width="150" height="20" rx="6" fill="#8A96FF" /><rect x="220" y="32" width="70" height="20" rx="6" fill="#FF9D85" />
                  <rect y="64" width="340" height="20" rx="6" fill="#fff" fillOpacity=".07" /><rect x="20" y="64" width="80" height="20" rx="6" fill="#fff" fillOpacity=".45" /><rect x="120" y="64" width="190" height="20" rx="6" fill="#FF9D85" fillOpacity=".7" />
                </g>
                <circle cx="320" cy="90" r="34" fill="none" stroke="#fff" strokeOpacity=".35" strokeDasharray="3 7"><animateTransform attributeName="transform" type="rotate" from="0 320 90" to="360 320 90" dur="24s" repeatCount="indefinite" /></circle>
              </svg>
            </Reveal>
            <div className="about-text">
              <Reveal as="p" className="first">I’m Kasuna Wasundara, a creative designer and live broadcaster from Kandy, Sri Lanka, passionate about graphic design, motion design and video editing.</Reveal>
              <Reveal as="p" delay={0.06}>My creative journey began at Kingswood College, Kandy, where I discovered graphic design through Kingswood Media Network. What started with designing posters for school societies gradually grew into an interest in video editing, motion design and live broadcasting.</Reveal>
              <Reveal as="p" delay={0.1}>Having completed my O/Ls with 9 Distinctions, I’m currently pursuing my A/Ls in the Physical Science stream. I serve as the Director of TV Kingswood at Kingswood Media Network and an Editor at the Kingswood Astronomical Society.</Reveal>
              <Reveal as="p" delay={0.14}>Beyond school, I’ve collaborated on various creative projects, working across graphic design, motion design and video editing.</Reveal>
              <Reveal as="p" delay={0.18}>I’m always exploring new ideas, experimenting with visuals and looking for ways to turn creative concepts into meaningful experiences.</Reveal>
            </div>
          </div>
        </div>
      </section>

      <section className="band">
        <div className="wrap">
          <Reveal as="p" className="kicker">Right now</Reveal>
          <div className="facts">
            {FACTS.map((f, i) => (
              <Reveal key={f.v} className="fact" delay={i * 0.08}>
                <p className="fact-k">{f.k}</p>
                <h3>{f.v}</h3>
                <p>{f.s}</p>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <section className="story">
        <div className="wrap">
          <Reveal as="h2" className="h2">How it <span className="serif">started</span></Reveal>
          <ol className="steps">
            {STORY.map((s, i) => (
              <Reveal as="li" key={s.n} delay={i * 0.1}>
                <span className="step-n">{s.n}</span>
                <h3>{s.t}</h3>
                <p>{s.d}</p>
              </Reveal>
            ))}
          </ol>
        </div>
      </section>

      <section className="approach">
        <div className="wrap">
          <Reveal as="h2" className="h2">How I <span className="serif">work</span></Reveal>
          <div className="cards3">
            {APPROACH.map((a, i) => (
              <Reveal key={a.t} className="card3" delay={i * 0.09}>
                <h3>{a.t}</h3>
                <p>{a.d}</p>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <section className="beyond">
        <div className="wrap">
          <Reveal as="h2" className="h2">Beyond <span className="serif">design</span></Reveal>
          <div className="beyond-grid">
            <Reveal className="beyond-card" delay={0.05}>
              <h3>Live broadcasting</h3>
              <p>As Director of TV Kingswood, I help run live coverage of school events, from the control desk to the final cut.</p>
            </Reveal>
            <Reveal className="beyond-card" delay={0.14}>
              <h3>Astronomy</h3>
              <p>Editing for the Kingswood Astronomical Society keeps one eye on the sky and the other on the timeline.</p>
            </Reveal>
          </div>
        </div>
      </section>
    </>
  );
}
