import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import { apiPlugin } from "./scripts/api-adapter.js";

// One config for three jobs: the dev server, the client bundle (dist/) and the
// server bundle used only at build time to prerender pages (dist-ssr/).
export default defineConfig(({ isSsrBuild }) => ({
  plugins: [react(), tailwindcss(), apiPlugin()],
  build: {
    target: "es2022",
    outDir: isSsrBuild ? "dist-ssr" : "dist",
    emptyOutDir: true,
    sourcemap: false,
    // Lists which output file each page became; the prerender step reads it to add preload hints.
    manifest: !isSsrBuild,
    // Never inline assets as data: URLs — the Content Security Policy only allows files from this origin.
    assetsInlineLimit: 0,
    chunkSizeWarningLimit: 700,
  },
  server: { port: 5173 },
  test: {
    environment: "node",
    include: ["tests/**/*.test.js"],
  },
}));
