// Same API base URL strategy as medi247-ui:
// - In Vite dev mode, use '/api' so requests go through Vite's proxy to http://localhost:8095
//   (avoids browser CORS issues during local development).
// - In production, use VITE_API_URL (or fall back to same-origin '/api').
const getBaseUrl = () => {
    const envUrl = (import.meta.env?.VITE_API_URL || '').trim()
    if (envUrl.startsWith('/')) {
        return envUrl
    }
    if (import.meta.env?.DEV) {
        return '/api'
    }
    if (typeof window !== 'undefined' && window.location) {
        const hostname = window.location.hostname
        if (
            hostname === 'localhost' ||
            hostname === '127.0.0.1' ||
            hostname === '[::1]' ||
            hostname.startsWith('192.168.') ||
            hostname.endsWith('.local')
        ) {
            return '/api'
        }
    }
    return envUrl || '/api'
}

export const API_CONFIG = {
    BASE_URL: getBaseUrl().replace(/\/$/, ''),
    ENDPOINTS: {
        HEALTH: '/health',
        LOGIN: '/auth/login',
        SIGNUP: '/auth/signup',
        ME: '/auth/me',
        REFRESH: '/auth/refresh',
        LOGOUT: '/auth/logout',
        ITEMS: '/items',
    },
}
