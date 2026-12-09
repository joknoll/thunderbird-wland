import { svelte } from "@sveltejs/vite-plugin-svelte";
import { defineConfig } from "vite-plus";

// The desktop page: a Svelte app around wland's client, served by wlandr from the image.
export default defineConfig({
  root: "src",
  base: "./",
  plugins: [svelte()],
  build: { outDir: "../dist", emptyOutDir: true, target: "es2022" },
  lint: { options: { typeAware: true, typeCheck: true } },
});
