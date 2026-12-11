// Merge both builds into one folder for static hosting: site at /, admin at /studio/
import { cpSync, rmSync, writeFileSync } from "node:fs";

rmSync("pages", { recursive: true, force: true });
cpSync("apps/site/dist", "pages", { recursive: true });
cpSync("apps/admin/dist", "pages/studio", { recursive: true });
writeFileSync("pages/.nojekyll", "");
console.log("assembled pages/ (site at /, admin at /studio/)");
