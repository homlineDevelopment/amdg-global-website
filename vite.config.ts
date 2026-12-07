/**
 * Vite build configuration. Enables the React plugin and the "@/" import alias
 * (maps to ./src) used across the project. Output is static, in dist/.
 * base "./" makes asset URLs relative, so the build works on GitHub Pages under
 * /amdg-global-website/ as well as on a custom domain root.
 */
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { fileURLToPath, URL } from "node:url";

export default defineConfig({
  base: "./",
  plugins: [react()],
  resolve: {
    alias: { "@": fileURLToPath(new URL("./src", import.meta.url)) },
  },
  build: { outDir: "dist", sourcemap: false },
});
