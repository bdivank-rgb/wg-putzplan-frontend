import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), tailwindcss()],
  server: {
    // Listen on all network interfaces, so a tunnel can reach the dev server
    host: true,
    // Accept any host name (the tunnel's URL). Note: this turns off Vite's host check.
    allowedHosts: true,
    // Requests to /api/... are forwarded to the Spring Boot backend
    proxy: {
      '/api': {
        target: 'http://localhost:8080',
        changeOrigin: true,
        // The browser sends its own Origin (e.g. https://xxx.trycloudflare.com). Spring's CORS config only
        // allows http://localhost:5173, so it rejects POST/PUT/DELETE with 403. Through the proxy the request
        // is server-to-server, so CORS is not needed: we drop the Origin header and Spring skips the check.
        configure: (proxy) => {
          proxy.on('proxyReq', (proxyReq) => proxyReq.removeHeader('origin'))
        },
      },
    },
  },
})
