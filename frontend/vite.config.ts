import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

// 生产构建产物输出到 frontend/dist，由现有 FastAPI 通过 StaticFiles 托管在 /assets。
// 开发时 Vite dev server 把 /api 反向代理到 FastAPI(:8000)，保持同源、无需 CORS。
export default defineConfig({
  plugins: [react(), tailwindcss()],
  base: '/',
  server: {
    port: 5173,
    proxy: {
      '/api': 'http://localhost:8000',
    },
  },
  build: {
    outDir: 'dist',
    emptyOutDir: true,
  },
})
