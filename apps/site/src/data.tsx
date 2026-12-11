import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { fetchWorks, SEED_WORKS, type Work } from "@portfolio/shared";

interface Ctx { works: Work[]; loading: boolean }
const WorksCtx = createContext<Ctx>({ works: [], loading: true });

export function WorksProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<Ctx>({ works: [], loading: true });
  useEffect(() => {
    let alive = true;
    fetchWorks()
      .then((works) => alive && setState({ works, loading: false }))
      .catch(() => alive && setState({ works: SEED_WORKS.filter((w) => w.published), loading: false }));
    return () => { alive = false };
  }, []);
  return <WorksCtx.Provider value={state}>{children}</WorksCtx.Provider>;
}

export const useWorks = () => useContext(WorksCtx);
