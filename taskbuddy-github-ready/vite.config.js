import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// The React app runs on 5173 and forwards API + WebSocket calls to the backend on 3000
export default defineConfig({
  plugins: [react()],
  server: {
    proxy: {
      '/api': 'http://localhost:3000',
      '/ws': { target: 'ws://localhost:3000', ws: true },
    },
  },
})
