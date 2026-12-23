import tailwind from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// File names include a code that changes with every update, so browsers always load the newest version
export default defineConfig(({ mode }) => { const v = mode === 'plain' ? '' : '-[hash]'; return {
  base: './', // relative paths, so it works on GitHub Pages under any repository name
  plugins: [react(), tailwind()],
  build: { chunkSizeWarningLimit: 1500, rollupOptions: { output: { entryFileNames: `assets/app${v}.js`, chunkFileNames: `assets/[name]${v}.js`, assetFileNames: `assets/[name]${v}[extname]` } } },
} })
