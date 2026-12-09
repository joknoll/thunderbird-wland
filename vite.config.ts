import { svelte } from "@sveltejs/vite-plugin-svelte";
import { defineConfig } from "vite-plus";

export default defineConfig({
  root: "src",
  base: "./",
  plugins: [svelte()],
  build: {
    outDir: "../container/usr/local/share/thunderbird-wland/desktop",
    emptyOutDir: true,
    target: "es2022",
  },
  lint: { options: { typeAware: true, typeCheck: true } },
});
