// Production build: client bundle → server bundle → prerendered HTML.
import { rm } from "node:fs/promises";
import { build } from "vite";
import { prerender } from "./prerender.mjs";

const started = Date.now();

await build({ logLevel: "info" });
await build({
  logLevel: "warn",
  build: { ssr: "src/entry-server.jsx", outDir: "dist-ssr", emptyOutDir: true },
});
await prerender();
// Build-time helpers that have no business being published.
await rm("dist-ssr", { recursive: true, force: true });
await rm("dist/.vite", { recursive: true, force: true });

console.log(`\n✓ Build complete in ${((Date.now() - started) / 1000).toFixed(1)}s`);
