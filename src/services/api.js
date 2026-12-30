import { API_CONFIG } from '../constants'
import { storageService } from './storage'

const BASE_URL = API_CONFIG.BASE_URL
const ENDPOINTS = API_CONFIG.ENDPOINTS

let unauthorizedHandler = null
export const setUnauthorizedHandler = (handler) => {
    unauthorizedHandler = handler
}

const getAuthHeaders = (includeJson = true) => {
    const headers = {}
    if (includeJson) {
        headers['Content-Type'] = 'application/json'
    }
    const token = storageService.getToken()
    if (token) {
        headers['Authorization'] = `Bearer ${token}`
    }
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

/**
 * Shared fetch wrapper modeled after medi247-ui's backendFetch:
 * - Adds X-Client header and Authorization Bearer token automatically
 * - Enforces request timeouts via AbortController
 * - Guards against unexpected HTML error pages
 * - Calls unauthorizedHandler on 401 for protected endpoints
 */
const apiFetch = async (path, options = {}) => {
    const url = `${BASE_URL}${path}`
    const method = String(options.method || 'GET').toUpperCase()
    const timeoutMs = method === 'GET' || method === 'HEAD' ? 25000 : 45000

    const headers = new Headers(options.headers || getAuthHeaders(options.body !== undefined))
    if (!headers.has('X-Client')) {
        headers.set('X-Client', 'template-frontend')
    }

    const controller = new AbortController()
    const timeoutId = setTimeout(() => controller.abort(), timeoutMs)

    let response
    try {
        response = await fetch(url, {
            ...options,
            headers,
            signal: controller.signal,
        })
    } catch (err) {
        if (err?.name === 'AbortError') {
            throw new Error('Request timed out. Please verify the backend is running.')
        }
        if (typeof navigator !== 'undefined' && navigator.onLine === false) {
            throw new Error('You appear to be offline.')
        }
        throw new Error('Unable to reach backend server. Make sure it is running on port 8095.')
    } finally {
        clearTimeout(timeoutId)
    }

    const data = await parseResponseJson(response).catch(() => ({}))

    if (response.status === 401) {
        const isAuthCall = path.startsWith('/auth/login') || path.startsWith('/auth/signup')
        if (!isAuthCall && headers.has('Authorization')) {
            storageService.clearAuth()
            if (typeof unauthorizedHandler === 'function') {
                unauthorizedHandler()
            }
        }
    }

    if (!response.ok) {
        const message = data?.message || data?.error || `Request failed (${response.status})`
        throw new Error(message)
    }

    return data
}

export const apiService = {
    // Health & Database connectivity
    getHealth: async () => apiFetch(ENDPOINTS.HEALTH, { headers: getAuthHeaders(false) }),

    // Auth
    signup: async ({ name, email, password }) => {
        const data = await apiFetch(ENDPOINTS.SIGNUP, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ name, email, password }),
        })
        if (data.token) {
            storageService.setAuth({ token: data.token, user: data.user, role: data.role })
        }
        return data
    },

    login: async ({ email, password }) => {
        const data = await apiFetch(ENDPOINTS.LOGIN, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ username: email, password }),
        })
        if (data.token) {
            storageService.setAuth({ token: data.token, user: data.user, role: data.role })
        }
        return data
    },

    getMe: async () => apiFetch(ENDPOINTS.ME),

    logout: async () => {
        try {
            await apiFetch(ENDPOINTS.LOGOUT, { method: 'POST' })
        } catch {
            // always clear local session even if backend is unreachable
        } finally {
            storageService.clearAuth()
        }
    },

    // Sample CRUD connected to database
    getItems: async () => apiFetch(ENDPOINTS.ITEMS),

    createItem: async ({ title, description }) =>
        apiFetch(ENDPOINTS.ITEMS, {
            method: 'POST',
            body: JSON.stringify({ title, description, completed: false }),
        }),

    updateItem: async (id, { title, description, completed }) =>
        apiFetch(`${ENDPOINTS.ITEMS}/${id}`, {
            method: 'PUT',
            body: JSON.stringify({ title, description, completed }),
        }),

    toggleItem: async (id) =>
        apiFetch(`${ENDPOINTS.ITEMS}/${id}/toggle`, {
            method: 'PATCH',
        }),

    deleteItem: async (id) =>
        apiFetch(`${ENDPOINTS.ITEMS}/${id}`, {
            method: 'DELETE',
        }),
}
