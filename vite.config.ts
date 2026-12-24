import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

export default defineConfig(({ mode }) => {
  const offline = mode === 'offline'
  return {
    base: './',
    plugins: [react(), tailwindcss()],
    build: {
      target: 'es2020',
      // The portable HTML includes binary images, the CV, fonts and all scripts.
      chunkSizeWarningLimit: offline ? 1100 : 500,
      outDir: offline ? 'offline' : 'dist',
      assetsInlineLimit: offline ? Number.MAX_SAFE_INTEGER : 4096,
      modulePreload: false,
      cssCodeSplit: false,
    },
  }
})
