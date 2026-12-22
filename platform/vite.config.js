import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [vue()],
  server: {
    port: 5173,
    fs: { allow: ['.', '../recruiting'] },
    open: false
  },
  build: {
    outDir: 'dist',
    sourcemap: false
  }
})
