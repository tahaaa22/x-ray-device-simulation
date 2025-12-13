import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import path from "path";

// https://vitejs.dev/config/
export default defineConfig(async ({ mode }) => {
  let devTagger;
  if (mode === "development") {
    try {
      const mod = await import("lovable-tagger");
      devTagger = mod.componentTagger;
    } catch (e) {
      // if dynamic import fails, continue without the tagger
      devTagger = undefined;
    }
  }

  return {
    server: {
      host: "::",
      port: 8080,
    },
    plugins: [react(), mode === "development" && devTagger && devTagger()].filter(Boolean),
    resolve: {
      alias: {
        "@": path.resolve(__dirname, "./src"),
      },
    },
  };
});
