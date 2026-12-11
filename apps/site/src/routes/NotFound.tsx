import { TLink } from "../motion/transition";

export function NotFound() {
  return (
    <section className="page">
      <div className="wrap">
        <p className="kicker">404</p>
        <h1 className="h2">This page <span className="serif">wandered off.</span></h1>
        <p className="lede">The link may be old or mistyped.</p>
        <p style={{ marginTop: "2rem" }}><TLink className="btn-o" to="/">Back to home</TLink></p>
      </div>
    </section>
  );
}
