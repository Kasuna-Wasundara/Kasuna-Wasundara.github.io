import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "@portfolio/shared/tokens.css";
import "./admin.css";
import { App } from "./App";

createRoot(document.getElementById("root")!).render(<StrictMode><App /></StrictMode>);
