import { defineConfig } from "vite-plus";

// The desktop page: wland's client, served by wlandr from the image.
export default defineConfig({
  root: "src",
  base: "./",
  build: { outDir: "../dist", emptyOutDir: true, target: "es2022" },
  lint: { options: { typeAware: true, typeCheck: true } },
  fmt: { ignorePatterns: ["src/index.html"] },
});
