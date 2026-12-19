import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

// Locally, /api goes to the live API, so the contact form and the visit counter work in `npm run dev` and
// `npm run preview` without the mail keys on this machine (the API allows localhost origins). To work on
// the backend itself, run `npm run dev:api` and start Vite with API_TARGET=http://localhost:8787.
const api = { "/api": { target: process.env.API_TARGET || "https://ganigustio.vercel.app", changeOrigin: true } };

export default defineConfig({
  plugins: [react(), tailwindcss()],
  server: { proxy: api },
  preview: { proxy: api },
  build: {
    chunkSizeWarningLimit: 1000,
    manifest: true,
    assetsInlineLimit: (file) => (/inter-sub|caveat-notes/.test(file) ? true : undefined),
  }
})