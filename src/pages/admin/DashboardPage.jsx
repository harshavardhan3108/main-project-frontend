import { useEffect, useState } from 'react'
import {
    Area,
    AreaChart,
    CartesianGrid,
    ResponsiveContainer,
    Tooltip,
    XAxis,
    YAxis,
} from 'recharts'
import { IndianRupee, ShoppingBag, Table2, TrendingUp } from 'lucide-react'
import AdminLayout from '../../components/AdminLayout'
import VegDot from '../../components/VegDot'
import { formatMoney } from '../../constants'
import { api } from '../../services/api'

export default function DashboardPage() {
    const [days, setDays] = useState(7)
    const [data, setData] = useState(null)
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState('')

    useEffect(() => {
        let cancelled = false
        api.admin
            .getAnalytics(days)
            .then((res) => {
                if (!cancelled) {
                    setData(res)
                    setError('')
                }
            })
            .catch((err) => {
                if (!cancelled) setError(err.message)
            })
            .finally(() => {
                if (!cancelled) setLoading(false)
            })
        return () => {
            cancelled = true
        }
    }, [days])

    const chartData = (data?.dailySales || []).map((pt) => ({
        date: pt.date.slice(5),
        revenue: Number(pt.revenue || 0),
        sessions: pt.sessionsCount,
    }))

    return (
        <AdminLayout
            title="Restaurant Analytics"
            subtitle="Real-time sales, table occupancy, and best-selling dishes."
            actions={
                <div className="inline-flex rounded-xl border border-stone-200 bg-white p-1 text-xs font-semibold">
                    {[7, 14, 30].map((d) => (
                        <button
                            key={d}
                            type="button"
                            onClick={() => setDays(d)}
                            className={`rounded-lg px-3 py-1.5 cursor-pointer ${
                                days === d ? 'bg-stone-900 text-white' : 'text-stone-600 hover:text-stone-900'
                            }`}
                        >
                            {d}d
                        </button>
                    ))}
                </div>
            }
        >
            {error && (
                <div className="mb-4 rounded-xl border border-rose-200 bg-rose-50 px-4 py-2.5 text-sm text-rose-700">
                    {error}
                </div>
            )}

            {loading || !data ? (
                <div className="py-20 text-center text-sm text-stone-500">Loading analytics...</div>
            ) : (
                <div className="space-y-6">
                    {/* KPI Cards */}
                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
                        {[
                            {
                                label: "Today's Revenue",
                                value: formatMoney(data.todayRevenue),
                                icon: IndianRupee,
                                accent: 'bg-amber-100 text-orange-700',
                            },
                            {
                                label: `${data.days}-Day Revenue`,
                                value: formatMoney(data.periodRevenue),
                                icon: TrendingUp,
                                accent: 'bg-emerald-100 text-emerald-700',
                            },
                            {
                                label: "Today's Orders",
                                value: data.todayOrdersCount,
                                sub: `${data.activeOrdersCount} active in kitchen`,
                                icon: ShoppingBag,
                                accent: 'bg-sky-100 text-sky-700',
                            },
                            {
                                label: 'Tables Occupied',
                                value: `${data.activeTablesCount} / ${data.totalTablesCount}`,
                                sub: `${data.paidSessionsCount} paid bills (${data.days}d)`,
                                icon: Table2,
                                accent: 'bg-purple-100 text-purple-700',
                            },
                        ].map(({ label, value, sub, icon: Icon, accent }) => (
                            <div key={label} className="rounded-2xl border border-stone-200 bg-white p-5 shadow-xs">
                                <div className="flex items-center justify-between">
                                    <p className="text-xs font-semibold text-stone-500">{label}</p>
                                    <span className={`flex h-9 w-9 items-center justify-center rounded-xl ${accent}`}>
                                        <Icon className="h-4 w-4" />
                                    </span>
                                </div>
                                <p className="mt-3 text-2xl font-extrabold text-stone-900">{value}</p>
                                {sub && <p className="mt-1 text-xs text-stone-500">{sub}</p>}
                            </div>
                        ))}
                    </div>

                    {/* Revenue Chart & Top Dishes */}
                    <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
                        <section className="lg:col-span-2 rounded-2xl border border-stone-200 bg-white p-6 shadow-xs">
                            <h2 className="text-base font-extrabold text-stone-900">
                                Revenue Trend (Last {data.days} Days)
                            </h2>
                            <p className="text-xs text-stone-500 mt-0.5">
                                Completed & paid dining sessions
                            </p>
                            <div className="mt-5 h-72 w-full">
                                <ResponsiveContainer width="100%" height="100%">
                                    <AreaChart data={chartData}>
                                        <defs>
                                            <linearGradient id="amberFill" x1="0" y1="0" x2="0" y2="1">
                                                <stop offset="5%" stopColor="#f59e0b" stopOpacity={0.4} />
                                                <stop offset="95%" stopColor="#f59e0b" stopOpacity={0.02} />
                                            </linearGradient>
                                        </defs>
                                        <CartesianGrid strokeDasharray="3 3" stroke="#ece7e1" />
                                        <XAxis dataKey="date" tick={{ fontSize: 12, fill: '#78716c' }} />
                                        <YAxis tick={{ fontSize: 12, fill: '#78716c' }} />
                                        <Tooltip
                                            formatter={(value) => [formatMoney(value), 'Revenue']}
                                            contentStyle={{ borderRadius: '12px', border: '1px solid #e7e5e4' }}
                                        />
                                        <Area
                                            type="monotone"
                                            dataKey="revenue"
                                            stroke="#ea580c"
                                            strokeWidth={2.5}
                                            fillOpacity={1}
                                            fill="url(#amberFill)"
                                        />
                                    </AreaChart>
                                </ResponsiveContainer>
                            </div>
                        </section>

                        <section className="rounded-2xl border border-stone-200 bg-white p-6 shadow-xs">
                            <h2 className="text-base font-extrabold text-stone-900">Top Selling Dishes</h2>
                            <p className="text-xs text-stone-500 mt-0.5">Last {data.days} days</p>
                            <div className="mt-4 divide-y divide-stone-100">
                                {data.topDishes.length === 0 ? (
                                    <p className="py-12 text-center text-sm text-stone-400">
                                        Orders placed via QR will show up here!
                                    </p>
                                ) : (
                                    data.topDishes.map((dish, idx) => (
                                        <div key={dish.name} className="flex items-center justify-between gap-2 py-3">
                                            <div className="flex items-center gap-2.5 min-w-0">
                                                <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-amber-100 text-[11px] font-bold text-orange-700">
                                                    {idx + 1}
                                                </span>
                                                <VegDot veg={dish.veg} />
                                                <span className="truncate text-sm font-semibold text-stone-800">
                                                    {dish.name}
                                                </span>
                                            </div>
                                            <div className="text-right shrink-0">
                                                <p className="text-xs font-extrabold text-stone-900">
                                                    {dish.quantitySold} sold
                                                </p>
                                                <p className="text-[11px] text-stone-500">
                                                    {formatMoney(dish.revenue)}
                                                </p>
                                            </div>
                                        </div>
                                    ))
                                )}
                            </div>
                        </section>
                    </div>
                </div>
            )}
        </AdminLayout>
    )
}
