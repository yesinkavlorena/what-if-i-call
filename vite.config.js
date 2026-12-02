import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// base './' supaya aman di-deploy ke GitHub Pages (subfolder repo)
export default defineConfig({
  base: './',
  plugins: [react()],
})
