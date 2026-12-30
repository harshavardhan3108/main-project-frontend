import { Navigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

export default function ProtectedRoute({ children, allowedRoles }) {
    const { isAuthenticated, checking, role } = useAuth()

    if (checking) {
        return (
            <div className="min-h-dvh flex items-center justify-center bg-stone-950 text-amber-200 text-sm">
                Verifying session...
            </div>
        )
    }

    if (!isAuthenticated) {
        return <Navigate to="/login" replace />
    }

    if (allowedRoles && allowedRoles.length > 0 && !allowedRoles.includes(role)) {
        return <Navigate to={role === 'STAFF' ? '/staff/kitchen' : '/'} replace />
    }

    return children
}
