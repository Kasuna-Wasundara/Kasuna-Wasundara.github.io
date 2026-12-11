import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// In production the admin is served from the /studio/ path of the same host as the public site.
export default defineConfig(({ command }) => ({
  plugins: [react()],
  base: command === "build" ? "/studio/" : "/",
  envDir: "../..",
  server: { port: 5174 },
}));
