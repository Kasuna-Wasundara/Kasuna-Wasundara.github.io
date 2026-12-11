import { useEffect } from "react";
import { Route, Routes, useLocation } from "react-router-dom";
import { WorksProvider } from "./data";
import { initLenis } from "./motion/lenis";
import { TransitionProvider } from "./motion/transition";
import { ProjectProvider } from "./components/ProjectModal";
import { Nav } from "./components/Nav";
import { Footer } from "./components/Footer";
import { Home } from "./routes/Home";
import { Work } from "./routes/Work";
import { About } from "./routes/About";
import { Qualifications } from "./routes/Qualifications";
import { NotFound } from "./routes/NotFound";

const TITLES: Record<string, string> = {
  "/": "Kasuna Wasundara | Graphic Designer, Video Editor and Motion Designer",
  "/work": "Work | Kasuna Wasundara",
  "/about": "About | Kasuna Wasundara",
  "/qualifications": "Qualifications | Kasuna Wasundara",
};

export function App() {
  const { pathname } = useLocation();
  useEffect(() => { initLenis() }, []);
  useEffect(() => { document.title = TITLES[pathname] ?? "Not found | Kasuna Wasundara" }, [pathname]);
  return (
    <WorksProvider>
      <TransitionProvider>
        <ProjectProvider>
          <Nav />
          <main key={pathname}>
            <Routes>
              <Route path="/" element={<Home />} />
              <Route path="/work" element={<Work />} />
              <Route path="/about" element={<About />} />
              <Route path="/qualifications" element={<Qualifications />} />
              <Route path="*" element={<NotFound />} />
            </Routes>
          </main>
          <Footer />
        </ProjectProvider>
      </TransitionProvider>
    </WorksProvider>
  );
}
