import { TLink } from "../motion/transition";
import { Socials } from "./Social";

export function Footer() {
  return (
    <footer className="footer">
      <div className="grain" style={{ opacity: 0.16 }} />
      <div className="wrap">
        <div className="f-top">
          <div className="f-brand">
            <TLink className="logo f-logo" to="/" aria-label="Kasuna Wasundara"><span>Kasuna</span><span>Wasundara</span></TLink>
            <p className="f-sub">Graphic designer, video editor and motion designer.</p>
          </div>
          <div className="f-col">
            <p className="f-h">Navigate</p>
            <TLink to="/">Home</TLink>
            <TLink to="/work">Work</TLink>
            <TLink to="/about">About</TLink>
            <TLink to="/qualifications">Qualifications</TLink>
          </div>
          <div className="f-col">
            <p className="f-h">Follow</p>
            <Socials />
          </div>
        </div>
        <div className="f-bot">
          <span>© {new Date().getFullYear()} Kasuna Wasundara. All rights reserved.</span>
          <span>Designed and built by me.</span>
        </div>
      </div>
    </footer>
  );
}
