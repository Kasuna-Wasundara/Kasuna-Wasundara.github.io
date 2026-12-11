import { useEffect, useState } from "react";
import { backendReady, hasSession, signOut } from "./api";
import { Login } from "./Login";
import { Dashboard } from "./Dashboard";

export function App() {
  const [state, setState] = useState<"loading" | "out" | "in">("loading");
  useEffect(() => { hasSession().then((ok) => setState(ok ? "in" : "out")).catch(() => setState("out")) }, []);
  if (state === "loading") return <div className="boot"><div className="grain" /></div>;
  if (state === "out") return <Login ready={backendReady} onDone={() => setState("in")} />;
  return <Dashboard onSignOut={async () => { await signOut(); setState("out") }} />;
}
