import { useEffect, useState } from 'react'
import { Check, ChefHat, Clock, RefreshCw, X } from 'lucide-react'
import AdminLayout from '../../components/AdminLayout'
import StatusBadge from '../../components/StatusBadge'
import VegDot from '../../components/VegDot'
import { api } from '../../services/api'

const NEXT_ACTION = {
    NEW: { next: 'PREPARING', label: 'Start Cooking' },
    PREPARING: { next: 'READY', label: 'Mark Ready' },
    READY: { next: 'SERVED', label: 'Mark Served' },
}

export default function KitchenBoardPage() {
    const [orders, setOrders] = useState([])
    const [filter, setFilter] = useState('ALL')
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState('')
    const [busyId, setBusyId] = useState(null)

    useEffect(() => {
        let cancelled = false
        const load = () => {
            api.staff
                .getActiveOrders()
                .then((data) => {
                    if (!cancelled) {
                        setOrders(Array.isArray(data) ? data : [])
                        setError('')
                    }
                })
                .catch((err) => {
                    if (!cancelled) setError(err.message)
                })
                .finally(() => {
                    if (!cancelled) setLoading(false)
                })
        }
        load()
        const timer = setInterval(load, 6000)
        return () => {
            cancelled = true
            clearInterval(timer)
        }
    }, [])

    const handleStatus = async (orderId, nextStatus) => {
        setBusyId(orderId)
        setError('')
        try {
            const updated = await api.staff.updateOrderStatus(orderId, nextStatus)
            setOrders((prev) =>
                nextStatus === 'SERVED' || nextStatus === 'CANCELLED'
                    ? prev.filter((o) => o.id !== orderId)
                    : prev.map((o) => (o.id === orderId ? updated : o)),
            )
        } catch (err) {
            setError(err.message)
        } finally {
            setBusyId(null)
        }
    }

    const filtered = orders.filter((o) => filter === 'ALL' || o.status === filter)

    return (
        <AdminLayout
            title="Live Kitchen Board"
            subtitle="Auto-refreshes every 6 seconds as guests place orders via QR."
            actions={
                <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-100 px-3 py-1.5 text-xs font-bold text-emerald-800">
                    <RefreshCw className="h-3.5 w-3.5 animate-spin" style={{ animationDuration: '4s' }} />
                    {orders.length} Active
                </span>
            }
        >
            {error && (
                <div className="mb-4 rounded-xl border border-rose-200 bg-rose-50 px-4 py-2.5 text-sm text-rose-700">
                    {error}
                </div>
            )}

            <div className="mb-6 flex flex-wrap gap-2">
                {['ALL', 'NEW', 'PREPARING', 'READY'].map((s) => (
                    <button
                        key={s}
                        type="button"
                        onClick={() => setFilter(s)}
                        className={`rounded-full px-4 py-1.5 text-xs font-bold transition-colors cursor-pointer ${
                            filter === s
                                ? 'bg-stone-900 text-white'
                                : 'border border-stone-200 bg-white text-stone-600 hover:border-amber-400'
                        }`}
                    >
                        {s} ({s === 'ALL' ? orders.length : orders.filter((o) => o.status === s).length})
                    </button>
                ))}
            </div>

            {loading ? (
                <div className="py-16 text-center text-sm text-stone-500">Loading kitchen queue...</div>
            ) : filtered.length === 0 ? (
                <div className="rounded-3xl border border-dashed border-stone-300 bg-white p-14 text-center">
                    <ChefHat className="mx-auto h-12 w-12 text-stone-300" />
                    <p className="mt-3 text-base font-bold text-stone-700">All caught up!</p>
                    <p className="mt-1 text-sm text-stone-500">No active orders in this view right now.</p>
                </div>
            ) : (
                <div className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3">
                    {filtered.map((order) => {
                        const action = NEXT_ACTION[order.status]
                        return (
                            <div
                                key={order.id}
                                className="flex flex-col rounded-2xl border border-stone-200 bg-white p-5 shadow-xs"
                            >
                                <div className="flex items-start justify-between gap-2 pb-3 border-b border-stone-100">
                                    <div>
                                        <span className="text-lg font-extrabold text-stone-900">
                                            Table {order.tableNumber}
                                        </span>
                                        <p className="flex items-center gap-1.5 text-xs text-stone-500 mt-0.5">
                                            <span className="font-semibold text-stone-700">{order.orderNumber}</span>
                                            <span>•</span>
                                            <Clock className="h-3 w-3" />
                                            {new Date(order.createdAt).toLocaleTimeString([], {
                                                hour: '2-digit',
                                                minute: '2-digit',
                                            })}
                                        </p>
                                    </div>
                                    <StatusBadge status={order.status} />
                                </div>

                                <div className="flex-1 py-3 space-y-2">
                                    {order.items.map((item) => (
                                        <div key={item.id} className="flex items-center justify-between text-sm">
                                            <div className="flex items-center gap-2">
                                                <VegDot veg={item.veg} />
                                                <span className="font-semibold text-stone-900">{item.name}</span>
                                            </div>
                                            <span className="rounded-md bg-stone-100 px-2 py-0.5 text-xs font-bold text-stone-800">
                                                ×{item.quantity}
                                            </span>
                                        </div>
                                    ))}
                                    {order.customerNote && (
                                        <p className="mt-2 rounded-xl bg-amber-50 px-3 py-2 text-xs text-amber-900">
                                            <strong>Note:</strong> {order.customerNote}
                                        </p>
                                    )}
                                </div>

                                <div className="mt-2 flex gap-2 pt-3 border-t border-stone-100">
                                    {action && (
                                        <button
                                            type="button"
                                            disabled={busyId === order.id}
                                            onClick={() => handleStatus(order.id, action.next)}
                                            className="btn-amber flex-1 inline-flex items-center justify-center gap-1.5 rounded-xl py-2.5 text-xs font-bold cursor-pointer"
                                        >
                                            <Check className="h-4 w-4" />
                                            {action.label}
                                        </button>
                                    )}
                                    {(order.status === 'NEW' || order.status === 'PREPARING') && (
                                        <button
                                            type="button"
                                            disabled={busyId === order.id}
                                            onClick={() => handleStatus(order.id, 'CANCELLED')}
                                            title="Cancel Order"
                                            className="rounded-xl border border-rose-200 px-3 text-rose-600 hover:bg-rose-50 cursor-pointer"
                                        >
                                            <X className="h-4 w-4" />
                                        </button>
                                    )}
                                </div>
                            </div>
                        )
                    })}
                </div>
            )}
        </AdminLayout>
    )
}
