import { defineConfig } from "vite";
import path from "node:path";
export default defineConfig({
  root: "src",
  base: "/admin/",
  build: { outDir: path.resolve(process.cwd(), "dist/admin"), emptyOutDir: false, rollupOptions: { input: path.resolve(process.cwd(), "src/index.html") } }
});
