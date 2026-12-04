import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), tailwindcss()],

  server: {
    proxy: {
      // Proxy every /api/* request to the production backend.
      // The browser only sees localhost, so CORS never fires in dev.
      '/api': {
        target: 'https://guptupasana.beingibandigital.in',
        changeOrigin: true,
        secure: true,
      },
    },
  },
})
