import { defineConfig } from "vite";
export default defineConfig({
  base: "./",
  publicDir: false,
  build: {
    target: "es2020",
    rollupOptions: {
      input: "src/main.ts",
      output: {
        entryFileNames: "atolye.js",
        assetFileNames: (asset) =>
          asset.names?.includes("main.css")
            ? "atolye.css"
            : "assets/[name]-[hash][extname]",
      },
    },
  },
});
