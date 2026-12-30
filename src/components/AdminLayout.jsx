import { Link, NavLink, useNavigate } from 'react-router-dom'
import {
    BarChart3,
    ChefHat,
    ExternalLink,
    Grid2X2,
    LogOut,
    QrCode,
    Settings,
    Users,
    UtensilsCrossed,
} from 'lucide-react'
import { useAuth } from '../context/AuthContext'

export default function AdminLayout({ title, subtitle, actions, children }) {
    const navigate = useNavigate()
    const { user, isAdmin, logout } = useAuth()

    const handleLogout = async () => {
        await logout()
        navigate('/login', { replace: true })
    }

    const navItems = [
        ...(isAdmin
            ? [{ to: '/admin', label: 'Analytics', icon: BarChart3, end: true }]
            : []),
        { to: '/staff/kitchen', label: 'Kitchen Board', icon: ChefHat },
        { to: '/staff/tables', label: 'Tables & Billing', icon: Grid2X2 },
        ...(isAdmin
            ? [
                  { to: '/admin/menu', label: 'Menu Items', icon: UtensilsCrossed },
                  { to: '/admin/tables', label: 'QR Tables', icon: QrCode },
                  { to: '/admin/staff', label: 'Staff', icon: Users },
                  { to: '/admin/settings', label: 'Settings', icon: Settings },
              ]
            : []),
    ]

    return (
        <div className="min-h-dvh flex bg-[#f6f3ee] text-stone-900">
            {/* Sidebar */}
            <aside className="hidden md:flex w-64 shrink-0 flex-col bg-[#14110f] text-stone-200 border-r border-white/5 no-print">
                <div className="flex items-center gap-3 px-6 py-6">
                    <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-amber-400 to-orange-600 text-stone-950 shadow-lg shadow-orange-600/25">
                        <UtensilsCrossed className="h-5 w-5" />
                    </div>
                    <div>
                        <p className="text-base font-extrabold text-white">ScanDine</p>
                        <p className="text-[11px] text-amber-300 font-semibold uppercase tracking-wider">
                            {isAdmin ? 'Admin Panel' : 'Kitchen Staff'}
                        </p>
                    </div>
                </div>

                <nav className="flex-1 space-y-1 px-3 py-2">
                    {navItems.map(({ to, label, icon: Icon, end }) => (
                        <NavLink
                            key={to}
                            to={to}
                            end={end}
                            className={({ isActive }) =>
                                `flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-semibold transition-colors ${
                                    isActive
                                        ? 'bg-gradient-to-r from-amber-500/20 to-orange-600/15 text-amber-300 border border-amber-400/20'
                                        : 'text-stone-400 hover:bg-white/5 hover:text-white border border-transparent'
                                }`
                            }
                        >
                            <Icon className="h-4 w-4" />
                            {label}
                        </NavLink>
                    ))}
                </nav>

                <div className="border-t border-white/10 p-4 space-y-3">
                    <Link
                        to="/"
                        className="flex items-center justify-between rounded-xl border border-white/10 bg-white/5 px-3.5 py-2 text-xs font-semibold text-stone-300 hover:border-amber-400/40 hover:text-amber-200 transition-colors"
                    >
                        <span>Customer View</span>
                        <ExternalLink className="h-3.5 w-3.5" />
                    </Link>

                    <div className="flex items-center justify-between gap-2 px-1">
                        <div className="min-w-0">
                            <p className="truncate text-xs font-bold text-white">{user?.name}</p>
                            <p className="truncate text-[11px] text-stone-400">{user?.email}</p>
                        </div>
                        <button
                            type="button"
                            onClick={handleLogout}
                            title="Logout"
                            className="rounded-lg p-2 text-stone-400 hover:bg-white/10 hover:text-rose-300 cursor-pointer"
                        >
                            <LogOut className="h-4 w-4" />
                        </button>
                    </div>
                </div>
            </aside>

            {/* Main Content */}
            <div className="flex min-w-0 flex-1 flex-col">
                {/* Mobile Top Nav */}
                <div className="md:hidden bg-[#14110f] text-white px-4 py-3 no-print">
                    <div className="flex items-center justify-between mb-3">
                        <div className="flex items-center gap-2">
                            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-amber-400 to-orange-600 text-stone-950">
                                <UtensilsCrossed className="h-4 w-4" />
                            </div>
                            <span className="font-extrabold">ScanDine</span>
                        </div>
                        <button
                            type="button"
                            onClick={handleLogout}
                            className="inline-flex items-center gap-1 rounded-lg border border-white/15 px-2.5 py-1 text-xs"
                        >
                            <LogOut className="h-3.5 w-3.5" />
                            Logout
                        </button>
                    </div>
                    <div className="flex gap-2 overflow-x-auto no-scrollbar">
                        {navItems.map(({ to, label, end }) => (
                            <NavLink
                                key={to}
                                to={to}
                                end={end}
                                className={({ isActive }) =>
                                    `shrink-0 rounded-full px-3 py-1.5 text-xs font-semibold ${
                                        isActive ? 'bg-amber-500 text-stone-950' : 'bg-white/10 text-stone-300'
                                    }`
                                }
                            >
                                {label}
                            </NavLink>
                        ))}
                    </div>
                </div>

                <header className="border-b border-stone-200 bg-white px-5 py-5 sm:px-8 no-print">
                    <div className="flex flex-wrap items-center justify-between gap-3">
                        <div>
                            <h1 className="text-xl font-extrabold text-stone-900 sm:text-2xl">{title}</h1>
                            {subtitle && <p className="mt-0.5 text-sm text-stone-500">{subtitle}</p>}
                        </div>
                        {actions && <div className="flex items-center gap-2">{actions}</div>}
                    </div>
                </header>

                <main className="flex-1 p-5 sm:p-8">{children}</main>
            </div>
        </div>
    )
}
