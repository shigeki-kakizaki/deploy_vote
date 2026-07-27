import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  plugins: [react()],
  // ★15-2 で追加：先頭 / を外す指示。/s01/ 配下で真っ白にならないため。
  base: "./",
  server: {
    // ★14-A ステップ1：/api への fetch を Express(3000) へ取り次ぐ（開発用の足場）。
    //   キーは "/api" 1本で /api/questions も /api/votes/:id も両方拾える。
    //   本番ではこの役を Nginx がやる（15-3）。
    proxy: {
      "/api": "http://localhost:3000",
    },
  },
});
