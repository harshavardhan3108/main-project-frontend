import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { ArrowLeft, ChefHat, ShieldCheck, UtensilsCrossed } from 'lucide-react'
import { useAuth } from '../context/AuthContext'

export default function LoginPage() {
    const navigate = useNavigate()
    const { login } = useAuth()

    const [email, setEmail] = useState('')
    const [password, setPassword] = useState('')
    const [submitting, setSubmitting] = useState(false)
    const [error, setError] = useState('')

    const handleSubmit = async (e) => {
        e.preventDefault()
        setError('')
        setSubmitting(true)
        try {
            const data = await login({ email: email.trim(), password })
            const role = (data.role || '').toUpperCase()
            navigate(role === 'ADMIN' ? '/admin' : '/staff/kitchen', { replace: true })
        } catch (err) {
            setError(err.message || 'Login failed.')
        } finally {
            setSubmitting(false)
        }
    }

    const fillDemo = (demoEmail, demoPass) => {
        setEmail(demoEmail)
        setPassword(demoPass)
        setError('')
    }

    return (
        <div className="min-h-dvh flex flex-col items-center justify-center bg-gradient-to-br from-[#14110f] via-[#1c1610] to-[#120e0b] px-4 py-10 text-white">
            <div className="w-full max-w-md space-y-5">
                <Link
                    to="/"
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-stone-400 hover:text-amber-300 transition-colors"
                >
                    <ArrowLeft className="h-3.5 w-3.5" />
                    Back to Customer Menu
                </Link>

                <div className="rounded-3xl border border-white/10 bg-white/[0.06] p-7 backdrop-blur-xl shadow-2xl">
                    <div className="mb-6 flex items-center gap-3">
                        <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-br from-amber-400 to-orange-600 text-stone-950 shadow-lg">
                            <UtensilsCrossed className="h-6 w-6" />
                        </div>
                        <div>
                            <h1 className="text-xl font-extrabold text-white">ScanDine Staff Login</h1>
                            <p className="text-xs text-stone-400">Kitchen board & restaurant admin portal</p>
                        </div>
                    </div>

                    {error && (
                        <div className="mb-4 rounded-xl border border-rose-400/30 bg-rose-500/15 px-3.5 py-2.5 text-sm text-rose-200">
                            {error}
                        </div>
                    )}

                    <form onSubmit={handleSubmit} className="space-y-4">
                        <div>
                            <label className="mb-1.5 block text-xs font-semibold text-stone-300" htmlFor="email">
                                Email
                            </label>
                            <input
                                id="email"
                                type="email"
                                required
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                placeholder="admin@scandine.com"
                                className="w-full rounded-xl border border-white/15 bg-black/30 px-3.5 py-2.5 text-sm text-white placeholder-stone-500 outline-none focus:border-amber-400 focus:ring-2 focus:ring-amber-400/20"
                            />
                        </div>

                        <div>
                            <label className="mb-1.5 block text-xs font-semibold text-stone-300" htmlFor="password">
                                Password
                            </label>
                            <input
                                id="password"
                                type="password"
                                required
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                placeholder="••••••••"
                                className="w-full rounded-xl border border-white/15 bg-black/30 px-3.5 py-2.5 text-sm text-white placeholder-stone-500 outline-none focus:border-amber-400 focus:ring-2 focus:ring-amber-400/20"
                            />
                        </div>

                        <button
                            type="submit"
                            disabled={submitting}
                            className="btn-amber w-full rounded-xl py-3 text-sm font-bold cursor-pointer"
                        >
                            {submitting ? 'Signing in...' : 'Sign In'}
                        </button>
                    </form>

                    {/* Quick Demo Credential Fill Buttons */}
                    <div className="mt-6 border-t border-white/10 pt-5">
                        <p className="mb-2.5 text-center text-[11px] font-semibold uppercase tracking-wider text-stone-400">
                            Quick Demo Fill
                        </p>
                        <div className="grid grid-cols-2 gap-2.5">
                            <button
                                type="button"
                                onClick={() => fillDemo('admin@scandine.com', 'admin123')}
                                className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-amber-400/30 bg-amber-500/10 py-2 text-xs font-semibold text-amber-200 hover:bg-amber-500/20 cursor-pointer"
                            >
                                <ShieldCheck className="h-3.5 w-3.5" />
                                Owner / Admin
                            </button>
                            <button
                                type="button"
                                onClick={() => fillDemo('kitchen@scandine.com', 'staff123')}
                                className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-white/15 bg-white/5 py-2 text-xs font-semibold text-stone-200 hover:bg-white/10 cursor-pointer"
                            >
                                <ChefHat className="h-3.5 w-3.5" />
                                Kitchen Staff
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    )
}
