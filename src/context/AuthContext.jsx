import { createContext, useCallback, useContext, useEffect, useState } from 'react'
import { api, setUnauthorizedHandler } from '../services/api'
import { AUTH_CHANGE_EVENT, storageService } from '../services/storage'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
    const [session, setSession] = useState(() => storageService.getAuth())
    const [checking, setChecking] = useState(() => Boolean(storageService.getToken()))

    useEffect(() => {
        const handleSync = () => setSession(storageService.getAuth())
        window.addEventListener(AUTH_CHANGE_EVENT, handleSync)
        window.addEventListener('storage', handleSync)
        setUnauthorizedHandler(() => setSession(null))
        return () => {
            window.removeEventListener(AUTH_CHANGE_EVENT, handleSync)
            window.removeEventListener('storage', handleSync)
            setUnauthorizedHandler(null)
        }
    }, [])

    useEffect(() => {
        if (!storageService.getToken()) return
        let cancelled = false
        api.auth
            .me()
            .then((user) => {
                if (!cancelled) storageService.updateUser(user)
            })
            .catch(() => {
                if (!cancelled) storageService.clearAuth()
            })
            .finally(() => {
                if (!cancelled) setChecking(false)
            })
        return () => {
            cancelled = true
        }
    }, [])

    const login = useCallback(async (credentials) => {
        const data = await api.auth.login(credentials)
        setSession(storageService.getAuth())
        return data
    }, [])

    const logout = useCallback(async () => {
        await api.auth.logout()
        setSession(null)
    }, [])

    const role = (session?.role || session?.user?.role || '').toUpperCase()

    const value = {
        user: session?.user || null,
        token: session?.token || null,
        role,
        isAdmin: role === 'ADMIN',
        isStaff: role === 'STAFF' || role === 'ADMIN',
        isAuthenticated: Boolean(session?.token),
        checking,
        login,
        logout,
    }

    return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
    const ctx = useContext(AuthContext)
    if (!ctx) throw new Error('useAuth must be used inside AuthProvider')
    return ctx
}
