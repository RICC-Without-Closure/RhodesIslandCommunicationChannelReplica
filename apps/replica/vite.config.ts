import { fileURLToPath } from "node:url";
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  // GitHub Pages serves under /<repo>/; local dev stays at /.
  base: process.env.RICC_PAGES_BASE ?? "/",
  plugins: [react()],
  publicDir: "../../public",
  resolve: {
    alias: {
      // Resolve emoji assets through the node_modules package contract. Do not copy them here.
      "@emoji-package": fileURLToPath(
        new URL(
          "./node_modules/@ricc-wc/arknights-emojis-stickers-icons",
          import.meta.url,
        ),
      ),
    },
  },
  server: { fs: { allow: ["../..", "../../.."] } },
  build: { outDir: "../../dist", emptyOutDir: true, assetsInlineLimit: 0 },
});
