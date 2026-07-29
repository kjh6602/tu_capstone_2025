import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import path from "path";

// 로컬 개발 시 API 요청을 Django(8000)로 프록시
// (배포 환경에서는 nginx가 같은 역할을 하므로 영향 없음)
const backendProxy = {
  target: "http://127.0.0.1:8000",
  changeOrigin: true,
};

export default defineConfig({
  plugins: [react()],
  server: {
    proxy: {
      "/accounts": backendProxy,
      "/blog": backendProxy,
      "/palette": backendProxy,
      "/colorai": backendProxy,
      "/generator": backendProxy,
      "/api": backendProxy,
      "/admin": backendProxy,
      "/media": backendProxy,
      "/health": backendProxy,
    },
  },
  optimizeDeps: {
    include: ["jwt-decode"]
  },
  commonjsOptions: {
    transformMixedEsModules: true,
    requireReturnsDefault: "preferred"
  },
  build: {
    outDir: "dist",
    assetsDir: "assets",
    rollupOptions: {
      input: {
        main: path.resolve(__dirname, "index.html")
      }
    }
  }
});
