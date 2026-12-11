import { siGithub } from "simple-icons";

const LINKEDIN =
  "M4.5 9.2h3V20h-3zM6 4a1.75 1.75 0 1 1 0 3.5A1.75 1.75 0 0 1 6 4zM10 9.2h2.9v1.5h.04c.4-.8 1.4-1.7 3-1.7 3.1 0 3.7 2 3.7 4.7V20h-3v-5.6c0-1.3 0-3-1.8-3s-2.1 1.4-2.1 2.9V20h-3z";

export const SOCIALS = [
  { id: "linkedin", label: "LinkedIn", href: "https://www.linkedin.com/in/kasuna-wasundara-095472455/", path: LINKEDIN, color: "#0A66C2" },
  { id: "github", label: "GitHub", href: "https://github.com/Kasuna-Wasundara", path: siGithub.path, color: "#F0F6FC" },
];

export function Socials() {
  return (
    <div className="f-soc">
      {SOCIALS.map((s) => (
        <a key={s.id} href={s.href} target="_blank" rel="noopener noreferrer" aria-label={s.label} style={{ "--brand": s.color } as React.CSSProperties}>
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d={s.path} fill="currentColor" /></svg>
        </a>
      ))}
    </div>
  );
}
