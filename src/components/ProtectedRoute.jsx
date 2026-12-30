import { Navigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

export default function ProtectedRoute({ children }) {
    const { isAuthenticated, checking } = useAuth()

    if (checking) {
        return (
            <div className="min-h-dvh flex items-center justify-center bg-slate-50 text-slate-600 text-sm">
                Verifying session...
            </div>
        )
    }

    if (!isAuthenticated) {
        return <Navigate to="/login" replace />
    }

    return children
}
