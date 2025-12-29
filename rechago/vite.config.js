/* eslint-env node */
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  preview: {
    host: true, // allow connections from network
    port: Number(process.env.PORT) || 4173,
    allowedHosts: ['rechago-rk4c.onrender.com']
  }
})
