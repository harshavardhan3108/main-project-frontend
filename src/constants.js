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
}

export const formatMoney = (amount, symbol = '₹') => {
    const num = Number(amount || 0)
    return `${symbol}${num.toLocaleString('en-IN', {
        minimumFractionDigits: num % 1 === 0 ? 0 : 2,
        maximumFractionDigits: 2,
    })}`
}
