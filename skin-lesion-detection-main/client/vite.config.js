import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  server: {
    allowedHosts: true,   // Bypass host check - allow all hosts (ngrok, etc.)
    host: true,           // Listen on all addresses
  },
})
