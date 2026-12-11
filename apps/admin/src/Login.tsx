import { useState, type FormEvent } from "react";
import { signIn } from "./api";

export function Login({ ready, onDone }: { ready: boolean; onDone: () => void }) {
  const [user, setUser] = useState("");
  const [pass, setPass] = useState("");
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);
  const [show, setShow] = useState(false);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if (!user.trim() || !pass) { setErr("Enter your username and password."); return }
    setBusy(true); setErr("");
    try { await signIn(user, pass); onDone() }
    catch (x) { setErr(x instanceof Error ? x.message : "Couldn’t sign in. Try again."); setBusy(false) }
  };

  return (
    <main className="login">
      <div className="grain" />
      <form className="login-card" onSubmit={submit} noValidate>
        <p className="login-logo"><span>Kasuna</span><span>Wasundara</span></p>
        <h1>Studio</h1>
        <p className="muted">Sign in to manage your work.</p>
        {!ready && <p className="notice">Supabase isn’t configured yet. Add your project URL and anon key to <code>.env.local</code>.</p>}
        <label>Username
          <input value={user} onChange={(e) => { setUser(e.target.value); setErr("") }} autoComplete="username" autoCapitalize="off" spellCheck={false} autoFocus />
        </label>
        <label>Password
          <span className="pw">
            <input type={show ? "text" : "password"} value={pass} onChange={(e) => { setPass(e.target.value); setErr("") }} autoComplete="current-password" />
            <button type="button" onClick={() => setShow(!show)} aria-label={show ? "Hide password" : "Show password"}>{show ? "Hide" : "Show"}</button>
          </span>
        </label>
        <p className="err" role="alert" aria-live="polite">{err}</p>
        <button className="btn primary" disabled={busy || !ready}>{busy ? "Signing in…" : "Sign in"}</button>
      </form>
    </main>
  );
}
