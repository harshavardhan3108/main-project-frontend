const AUTH_KEY = 'app_auth_session'
export const AUTH_CHANGE_EVENT = 'app_auth_changed'

const SECRET_FIELDS = ['password', 'confirmPassword']

const withoutSecrets = (value) => {
    if (!value || typeof value !== 'object') return value
    if (Array.isArray(value)) return value.map(withoutSecrets)
    const clean = {}
    Object.entries(value).forEach(([key, item]) => {
        if (SECRET_FIELDS.includes(key)) return
        clean[key] = item && typeof item === 'object' ? withoutSecrets(item) : item
    })
    return clean
}

const safeParse = (raw, fallback = null) => {
    try {
        return raw ? JSON.parse(raw) : fallback
    } catch {
        return fallback
    }
}

const emitAuthChange = (reason) => {
    try {
        if (typeof window !== 'undefined' && typeof window.dispatchEvent === 'function') {
            window.dispatchEvent(new CustomEvent(AUTH_CHANGE_EVENT, { detail: { reason } }))
        }
    } catch {
        // ignore in non-browser environments
    }
}

export const storageService = {
    getAuth: () => safeParse(localStorage.getItem(AUTH_KEY), null),

    getToken: () => storageService.getAuth()?.token || null,

    setAuth: ({ token, user, role }) => {
        const payload = withoutSecrets({ token, user, role })
        localStorage.setItem(AUTH_KEY, JSON.stringify(payload))
        emitAuthChange('set')
    },

    updateUser: (user) => {
        const current = storageService.getAuth()
        if (!current) return
        localStorage.setItem(AUTH_KEY, JSON.stringify(withoutSecrets({ ...current, user })))
        emitAuthChange('update')
    },

    clearAuth: () => {
        localStorage.removeItem(AUTH_KEY)
        emitAuthChange('clear')
    },

    isAuthenticated: () => Boolean(storageService.getToken()),
}
