import { defineConfig } from "vite-plus";

export default defineConfig({
  base: "/pixi-loader/",
  build: {
    emptyOutDir: true,
    outDir: "dist-pages",
  },
});
