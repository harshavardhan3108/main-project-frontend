import { API_CONFIG } from '../constants'
import { storageService } from './storage'

const BASE_URL = API_CONFIG.BASE_URL

let unauthorizedHandler = null
export const setUnauthorizedHandler = (handler) => {
    unauthorizedHandler = handler
}

const getAuthHeaders = (includeJson = true) => {
    const headers = {}
    if (includeJson) headers['Content-Type'] = 'application/json'
    const token = storageService.getToken()
    if (token) headers['Authorization'] = `Bearer ${token}`
    return headers
}

const parseResponseJson = async (response) => {
    const contentType = String(response.headers?.get?.('content-type') || '').toLowerCase()
    if (contentType.includes('text/html')) {
        throw new Error(`Unexpected HTML response from server (${response.status})`)
    }
    const text = await response.text()
    return text ? JSON.parse(text) : {}
}

const apiFetch = async (path, options = {}) => {
    const url = `${BASE_URL}${path}`
    const method = String(options.method || 'GET').toUpperCase()
    // Render free tier cold-starts can take 30-55s after 15 min idle
    const timeoutMs = method === 'GET' || method === 'HEAD' ? 65000 : 65000

    const headers = new Headers(options.headers || getAuthHeaders(options.body !== undefined))
    if (!headers.has('X-Client')) {
        headers.set('X-Client', 'scandine-ui')
    }

    const controller = new AbortController()
    const timeoutId = setTimeout(() => controller.abort(), timeoutMs)

    let response
    try {
        response = await fetch(url, { ...options, headers, signal: controller.signal })
    } catch (err) {
        if (err?.name === 'AbortError') {
            throw new Error('Request timed out. Please verify the backend is running.')
        }
        throw new Error('Unable to reach ScanDine backend. Make sure it is running on port 8095.')
    } finally {
        clearTimeout(timeoutId)
    }

    const data = await parseResponseJson(response).catch(() => ({}))

    if (response.status === 401) {
        const isAuthCall = path.startsWith('/auth/login') || path.startsWith('/auth/signup')
        if (!isAuthCall && headers.has('Authorization')) {
            storageService.clearAuth()
            if (typeof unauthorizedHandler === 'function') unauthorizedHandler()
        }
    }

    if (!response.ok) {
        const message = data?.message || data?.error || `Request failed (${response.status})`
        throw new Error(message)
    }

    return data
}

export const api = {
    health: () => apiFetch('/health', { headers: {} }),

    auth: {
        login: async ({ email, password }) => {
            const data = await apiFetch('/auth/login', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ username: email, password }),
            })
            if (data.token) {
                storageService.setAuth({ token: data.token, user: data.user, role: data.role })
            }
            return data
        },
        me: () => apiFetch('/auth/me'),
        logout: async () => {
            try {
                await apiFetch('/auth/logout', { method: 'POST' })
            } catch {
                // always clear local session
            } finally {
                storageService.clearAuth()
            }
        },
    },

    pub: {
        getMenu: () => apiFetch('/public/menu', { headers: {} }),
        getTables: () => apiFetch('/public/tables', { headers: {} }),
        getTablePage: (qrToken) => apiFetch(`/public/tables/${encodeURIComponent(qrToken)}`, { headers: {} }),
        getTableSession: (qrToken) =>
            apiFetch(`/public/tables/${encodeURIComponent(qrToken)}/session`, { headers: {} }),
        placeOrder: (qrToken, payload) =>
            apiFetch(`/public/tables/${encodeURIComponent(qrToken)}/orders`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(payload),
            }),
    },

    staff: {
        getActiveOrders: () => apiFetch('/staff/orders/active'),
        getAllOrders: () => apiFetch('/staff/orders'),
        updateOrderStatus: (id, status) =>
            apiFetch(`/staff/orders/${id}/status`, {
                method: 'PATCH',
                body: JSON.stringify({ status }),
            }),
        getTables: () => apiFetch('/staff/tables'),
        getBill: (sessionId) => apiFetch(`/staff/sessions/${sessionId}/bill`),
        paySession: (sessionId) => apiFetch(`/staff/sessions/${sessionId}/pay`, { method: 'POST' }),
    },

    admin: {
        getCategories: () => apiFetch('/admin/categories'),
        createCategory: (payload) =>
            apiFetch('/admin/categories', { method: 'POST', body: JSON.stringify(payload) }),
        updateCategory: (id, payload) =>
            apiFetch(`/admin/categories/${id}`, { method: 'PUT', body: JSON.stringify(payload) }),
        deleteCategory: (id) => apiFetch(`/admin/categories/${id}`, { method: 'DELETE' }),

        getMenuItems: () => apiFetch('/admin/menu-items'),
        uploadImage: (file) => {
            const formData = new FormData()
            formData.append('file', file)
            return apiFetch('/admin/images', {
                method: 'POST',
                headers: getAuthHeaders(false),
                body: formData,
            })
        },
        createMenuItem: (payload) =>
            apiFetch('/admin/menu-items', { method: 'POST', body: JSON.stringify(payload) }),
        updateMenuItem: (id, payload) =>
            apiFetch(`/admin/menu-items/${id}`, { method: 'PUT', body: JSON.stringify(payload) }),
        setAvailability: (id, available) =>
            apiFetch(`/admin/menu-items/${id}/availability`, {
                method: 'PATCH',
                body: JSON.stringify({ available }),
            }),
        deleteMenuItem: (id) => apiFetch(`/admin/menu-items/${id}`, { method: 'DELETE' }),

        getTables: () => apiFetch('/admin/tables'),
        createTable: (payload) =>
            apiFetch('/admin/tables', { method: 'POST', body: JSON.stringify(payload) }),
        updateTable: (id, payload) =>
            apiFetch(`/admin/tables/${id}`, { method: 'PUT', body: JSON.stringify(payload) }),
        regenerateQr: (id) => apiFetch(`/admin/tables/${id}/regenerate-qr`, { method: 'POST' }),
        deleteTable: (id) => apiFetch(`/admin/tables/${id}`, { method: 'DELETE' }),

        getStaff: () => apiFetch('/admin/staff'),
        createStaff: (payload) =>
            apiFetch('/admin/staff', { method: 'POST', body: JSON.stringify(payload) }),
        deleteStaff: (id) => apiFetch(`/admin/staff/${id}`, { method: 'DELETE' }),

        getSettings: () => apiFetch('/admin/settings'),
        updateSettings: (payload) =>
            apiFetch('/admin/settings', { method: 'PUT', body: JSON.stringify(payload) }),

        getAnalytics: (days = 7) => apiFetch(`/admin/analytics?days=${days}`),
    },
}
