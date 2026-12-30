import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react-swc'
import tailwindcss from '@tailwindcss/vite'

export default defineConfig(({ mode }) => {
    const env = loadEnv(mode, process.cwd(), 'VITE_')
    // In local dev, /api requests proxy directly to your Spring Boot backend (port 8095).
    const proxyTarget = (env.VITE_PROXY_TARGET || 'http://localhost:8095').trim()

    return {
        plugins: [react(), tailwindcss()],
        server: {
            port: 5172,
            strictPort: true,
            proxy: {
                '/api': {
                    target: proxyTarget,
                    changeOrigin: true,
                    secure: false,
                    ws: true,
                },
            },
        },
        preview: {
            port: 5172,
            strictPort: true,
        },
    }
})
