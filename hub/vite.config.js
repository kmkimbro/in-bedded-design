import path from "node:path";
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { buildHubData } from "./scripts/build-data.mjs";

// HUB_SAMPLE=1 adds the sample prototypes (hub/sample/projects) and roadmap sweep (hub/sample/roadmap), for demos.
const extraProjectRoots = process.env.HUB_SAMPLE ? [path.resolve(__dirname, "sample/projects")] : [];
const extraRoadmapRoots = process.env.HUB_SAMPLE ? [path.resolve(__dirname, "sample/roadmap")] : [];

// Serves /hub-data.json fresh on every request while developing, and bakes a snapshot
// into the build. HUB_OFFLINE=1 skips the ticket source.
function hubData() {
  const options = () => ({ work: !process.env.HUB_OFFLINE, extraProjectRoots, extraRoadmapRoots });
  return {
    name: "hub-data",
    configureServer(server) {
      server.middlewares.use("/hub-data.json", async (_req, res) => {
        const data = await buildHubData(options());
        res.setHeader("Content-Type", "application/json");
        res.end(JSON.stringify(data));
      });
    },
    async generateBundle() {
      const data = await buildHubData(options());
      this.emitFile({ type: "asset", fileName: "hub-data.json", source: JSON.stringify(data) });
    },
  };
}

export default defineConfig({
  base: "./",
  plugins: [react(), hubData()],
  publicDir: "public", // embedded internal tools (scripts/sync-tools.mjs)
  build: { chunkSizeWarningLimit: 1000 },
  server: { fs: { allow: [path.resolve(__dirname, "..")] } },
});
