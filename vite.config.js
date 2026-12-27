import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

// En la versión publicada no hace falta permitir WebSocket (ws / wss), que solo usa el
// servidor de desarrollo para recargar. Lo quitamos de la política de seguridad en producción.
function cspSinWebSocketEnProduccion() {
  return {
    name: 'csp-sin-websocket-en-produccion',
    apply: 'build',
    transformIndexHtml(html) {
      return html.replace(' ws: wss:', '')
    },
  }
}

// Configuración de Vite: React + Tailwind CSS v4
export default defineConfig({
  plugins: [react(), tailwindcss(), cspSinWebSocketEnProduccion()],
  build: {
    rollupOptions: {
      output: {
        // Separa las librerías en archivos propios para que ningún archivo pase de 500 kB
        manualChunks(id) {
          if (id.includes('node_modules')) {
            if (id.includes('@supabase')) return 'supabase'
            if (id.includes('framer-motion') || id.includes('motion-dom') || id.includes('motion-utils')) return 'animaciones'
            if (id.includes('lucide-react')) return 'iconos'
            return 'vendor'
          }
        },
      },
    },
  },
})
