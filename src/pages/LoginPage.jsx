import { useCallback, useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { LogIn } from 'lucide-react'
import ConnectionBadge from '../components/ConnectionBadge'
import { useAuth } from '../context/AuthContext'
import { apiService } from '../services/api'

export default function LoginPage() {
    const navigate = useNavigate()
    const { login } = useAuth()

    const [email, setEmail] = useState('')
    const [password, setPassword] = useState('')
    const [submitting, setSubmitting] = useState(false)
    const [error, setError] = useState('')

    const [health, setHealth] = useState(null)
    const [healthLoading, setHealthLoading] = useState(true)
    const [healthError, setHealthError] = useState('')

    const checkHealth = useCallback(async () => {
        setHealthLoading(true)
        setHealthError('')
        try {
            const data = await apiService.getHealth()
            setHealth(data)
        } catch (err) {
            setHealth(null)
            setHealthError(err.message)
        } finally {
            setHealthLoading(false)
        }
    }, [])

    useEffect(() => {
        let cancelled = false
        apiService
            .getHealth()
            .then((data) => {
                if (!cancelled) {
                    setHealth(data)
                    setHealthError('')
                }
            })
            .catch((err) => {
                if (!cancelled) {
                    setHealth(null)
                    setHealthError(err.message)
                }
            })
            .finally(() => {
                if (!cancelled) {
                    setHealthLoading(false)
                }
            })
        return () => {
            cancelled = true
        }
    }, [])

    const handleSubmit = async (e) => {
        e.preventDefault()
        setError('')
        setSubmitting(true)
        try {
            await login({ email: email.trim(), password })
            navigate('/dashboard', { replace: true })
        } catch (err) {
            setError(err.message || 'Login failed.')
        } finally {
            setSubmitting(false)
        }
    }

    return (
        <div className="min-h-dvh flex flex-col justify-center bg-slate-50 px-4 py-10">
            <div className="mx-auto w-full max-w-md space-y-5">
                <ConnectionBadge
                    health={health}
                    loading={healthLoading}
                    error={healthError}
                    onRefresh={checkHealth}
                />

                <div className="rounded-2xl border border-slate-200 bg-white p-7 shadow-sm">
                    <div className="mb-6 flex items-center gap-3">
                        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-500 to-purple-600 text-white">
                            <LogIn className="h-5 w-5" />
                        </div>
                        <div>
                            <h1 className="text-xl font-bold text-slate-900">Sign in</h1>
                            <p className="text-sm text-slate-500">Full-stack starter template</p>
                        </div>
                    </div>

                    {error && (
                        <div className="mb-4 rounded-lg border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-sm text-rose-700">
                            {error}
                        </div>
                    )}

                    <form onSubmit={handleSubmit} className="space-y-4">
                        <div>
                            <label className="mb-1.5 block text-sm font-medium text-slate-700" htmlFor="login-email">
                                Email
                            </label>
                            <input
                                id="login-email"
                                type="email"
                                required
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                placeholder="you@example.com"
                                className="w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
                            />
                        </div>

                        <div>
                            <label className="mb-1.5 block text-sm font-medium text-slate-700" htmlFor="login-password">
                                Password
                            </label>
                            <input
                                id="login-password"
                                type="password"
                                required
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                placeholder="••••••••"
                                className="w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
                            />
                        </div>

                        <button
                            type="submit"
                            disabled={submitting}
                            className="btn-primary w-full rounded-lg px-4 py-2.5 text-sm font-semibold cursor-pointer"
                        >
                            {submitting ? 'Signing in...' : 'Sign in'}
                        </button>
                    </form>

                    <p className="mt-5 text-center text-sm text-slate-600">
                        Don&apos;t have an account?{' '}
                        <Link to="/signup" className="font-semibold text-indigo-600 hover:underline">
                            Create account
                        </Link>
                    </p>
                </div>
            </div>
        </div>
    )
}
