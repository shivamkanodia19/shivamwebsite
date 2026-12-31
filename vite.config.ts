import { copyFileSync, existsSync, mkdirSync } from "fs";
import path from "path";
import { defineConfig } from "vitest/config";
import react from "@vitejs/plugin-react-swc";
import tailwindcss from "@tailwindcss/vite";
import { imagetools } from "vite-imagetools";

const spaRoutes = [
  "pitch",
  "admin",
  "work/matic",
  "work/legends",
  "work/clinicalhours",
  "work/zipline",
  "projects",
];

// https://vitejs.dev/config/
export default defineConfig({
  base: "/",
  server: {
    host: "::",
    port: 8080,
  },
  plugins: [
    react(),
    tailwindcss(),
    imagetools(),
    {
      name: "spa-fallback-pages",
      closeBundle() {
        const dist = path.resolve(__dirname, "dist");
        const indexPath = path.join(dist, "index.html");
        if (!existsSync(indexPath)) return;

        copyFileSync(indexPath, path.join(dist, "404.html"));

        for (const route of spaRoutes) {
          const dir = path.join(dist, route);
          mkdirSync(dir, { recursive: true });
          copyFileSync(indexPath, path.join(dir, "index.html"));
        }
      },
    },
  ],
  build: {
    rollupOptions: {
      output: {
        /* Split large vendors so no single chunk passes the 500 kB warning. */
        manualChunks(id) {
          if (!id.includes("node_modules")) return undefined;
          if (id.includes("posthog-js")) return "vendor-analytics";
          if (id.includes("framer-motion") || id.includes("motion-dom") || id.includes("motion-utils")) return "vendor-motion";
          if (/node_modules\/(react|react-dom|react-router|react-router-dom|scheduler)\//.test(id)) return "vendor-react";
          return undefined;
        },
      },
    },
  },
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
  },
  test: {
    environment: "jsdom",
    include: ["tests/**/*.unit.test.ts?(x)"],
  },
});
