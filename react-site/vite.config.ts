import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";

export default defineConfig({
  base: "./",
  plugins: [react(), tailwindcss()],
  build: {
    outDir: "dist",
    rollupOptions: {
      // Each case study gets a permanent, crawlable URL: work/<slug>/
      input: {
        main: "index.html",
        "alx-arabia": "work/alx-arabia/index.html",
      },
    },
  },
});
