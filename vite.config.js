import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  optimizeDeps: {
    // Pre-bundle React together with all hook-dependent deps so Vite never
    // creates a split React instance (avoids "Invalid hook call" on HMR).
    include: ['react', 'react-dom', 'react-hook-form', 'zustand'],
  },
})
