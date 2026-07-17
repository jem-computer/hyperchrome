import path from "node:path";
import { fileURLToPath } from "node:url";

import { defineConfig } from "vite";

const rootDir = path.dirname(fileURLToPath(import.meta.url));

export default defineConfig({
  publicDir: false,
  resolve: {
    alias: {
      "@": path.resolve(rootDir, "src"),
      "#": path.resolve(rootDir, "src"),
    },
  },
  build: {
    emptyOutDir: true,
    outDir: "dist/package",
    lib: {
      entry: path.resolve(rootDir, "src/infinite-chrome/index.ts"),
      fileName: "infinite-chrome",
      formats: ["es"],
      name: "InfiniteChrome",
    },
    rollupOptions: {
      external: [
        "react",
        "react/jsx-runtime",
        "@react-three/fiber",
        /^three(?:\/.*)?$/,
      ],
    },
  },
});
