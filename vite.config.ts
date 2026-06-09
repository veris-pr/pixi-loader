import { defineConfig } from "vite-plus";

export default defineConfig({
  build: {
    emptyOutDir: false,
    lib: {
      entry: "src/index.ts",
      formats: ["es"],
      fileName: "index",
    },
  },
  pack: {
    entry: ["src/index.ts", "src/react.ts", "src/preact.ts"],
    dts: true,
    format: ["esm"],
    sourcemap: true,
  },
});
