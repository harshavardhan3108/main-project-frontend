import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { motion } from 'framer-motion'
import { ArrowLeft, ChefHat, Clock, Plus, RefreshCw, UtensilsCrossed } from 'lucide-react'
import StatusBadge from '../../components/StatusBadge'
import VegDot from '../../components/VegDot'
import { formatMoney } from '../../constants'
import { api } from '../../services/api'

const STEPS = ['NEW', 'PREPARING', 'READY', 'SERVED']

export default function TableOrdersPage() {
    const { qrToken } = useParams()
    const [session, setSession] = useState(null)
    const [hasOpen, setHasOpen] = useState(false)
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState('')

    useEffect(() => {
        let cancelled = false
        const fetchSession = () => {
            api.pub
                .getTableSession(qrToken)
                .then((res) => {
                    if (cancelled) return
                    setHasOpen(Boolean(res.hasOpenSession))
                    setSession(res.session || null)
                    setError('')
                })
                .catch((err) => {
                    if (!cancelled) setError(err.message)
                })
                .finally(() => {
                    if (!cancelled) setLoading(false)
                })
        }
        fetchSession()
        const timer = setInterval(fetchSession, 8000)
        return () => {
            cancelled = true
            clearInterval(timer)
        }
    }, [qrToken])

    return (
        <div className="min-h-dvh bg-[#fdfaf6] text-stone-900">
            <header className="bg-[#14110f] text-white">
                <div className="mx-auto flex max-w-3xl items-center justify-between gap-3 px-4 py-5">
                    <Link
                        to={`/table/${qrToken}`}
                        className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-3.5 py-2 text-xs font-semibold hover:bg-white/10"
                    >
                        <ArrowLeft className="h-3.5 w-3.5" />
                        Back to Menu
                    </Link>
                    <div className="flex items-center gap-2 text-xs text-emerald-300 font-semibold">
                        <RefreshCw className="h-3.5 w-3.5 animate-spin" style={{ animationDuration: '4s' }} />
                        Live Updates
                    </div>
                </div>
            </header>

            <main className="mx-auto max-w-3xl px-4 py-8 space-y-6">
                {loading ? (
                    <div className="py-20 text-center text-sm text-stone-500">Checking your live orders...</div>
                ) : error ? (
                    <div className="rounded-2xl border border-rose-200 bg-rose-50 p-6 text-center text-sm text-rose-700">
                        {error}
                    </div>
                ) : !hasOpen || !session ? (
                    <div className="rounded-3xl border border-dashed border-stone-300 bg-white p-12 text-center space-y-4">
                        <UtensilsCrossed className="mx-auto h-12 w-12 text-stone-300" />
                        <h1 className="text-xl font-extrabold text-stone-900">No Active Orders Yet</h1>
                        <p className="text-sm text-stone-500">
                            Head back to the menu to send your first round of dishes to the kitchen.
                        </p>
                        <Link
                            to={`/table/${qrToken}`}
                            className="btn-amber inline-flex items-center gap-2 rounded-full px-6 py-3 text-sm font-bold"
                        >
                            <Plus className="h-4 w-4" />
                            Browse Menu
                        </Link>
                    </div>
                ) : (
                    <>
                        <div className="rounded-3xl border border-stone-200 bg-white p-6 shadow-sm flex flex-wrap items-center justify-between gap-4">
                            <div>
                                <p className="text-xs font-bold uppercase tracking-widest text-orange-600">
                                    Table {session.tableNumber} • Session {session.sessionCode}
                                </p>
                                <h1 className="mt-1 text-2xl font-extrabold text-stone-900">
                                    Live Order Status
                                </h1>
                            </div>
                            <Link
                                to={`/table/${qrToken}`}
                                className="btn-amber inline-flex items-center gap-1.5 rounded-full px-5 py-2.5 text-sm font-bold"
                            >
                                <Plus className="h-4 w-4" />
                                Add More Items
                            </Link>
                        </div>

                        <div className="space-y-4">
                            {session.orders.map((order, idx) => {
                                const activeStep = STEPS.indexOf(order.status)
                                return (
                                    <motion.div
                                        key={order.id}
                                        initial={{ opacity: 0, y: 16 }}
                                        animate={{ opacity: 1, y: 0 }}
                                        transition={{ delay: idx * 0.05 }}
                                        className="rounded-3xl border border-stone-200 bg-white p-5 shadow-xs space-y-4"
                                    >
                                        <div className="flex flex-wrap items-center justify-between gap-2">
                                            <div className="flex items-center gap-2.5">
                                                <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-amber-100 text-orange-600">
                                                    <ChefHat className="h-5 w-5" />
                                                </span>
                                                <div>
                                                    <p className="text-sm font-extrabold text-stone-900">
                                                        {order.orderNumber}
                                                    </p>
                                                    <p className="flex items-center gap-1 text-[11px] text-stone-500">
                                                        <Clock className="h-3 w-3" />
                                                        {new Date(order.createdAt).toLocaleTimeString([], {
                                                            hour: '2-digit',
                                                            minute: '2-digit',
                                                        })}
                                                    </p>
                                                </div>
                                            </div>
                                            <StatusBadge status={order.status} />
                                        </div>

                                        {order.status !== 'CANCELLED' && (
                                            <div className="grid grid-cols-4 gap-2">
                                                {STEPS.map((step, i) => (
                                                    <div key={step} className="space-y-1">
                                                        <div
                                                            className={`h-1.5 rounded-full transition-colors ${
                                                                i <= activeStep ? 'bg-gradient-to-r from-amber-400 to-orange-600' : 'bg-stone-200'
                                                            }`}
                                                        />
                                                        <p
                                                            className={`text-[10px] font-bold text-center ${
                                                                i <= activeStep ? 'text-orange-700' : 'text-stone-400'
                                                            }`}
                                                        >
                                                            {step}
                                                        </p>
                                                    </div>
                                                ))}
                                            </div>
                                        )}

                                        <div className="divide-y divide-stone-100 border-t border-stone-100 pt-2">
                                            {order.items.map((item) => (
                                                <div key={item.id} className="flex items-center justify-between py-2 text-sm">
                                                    <div className="flex items-center gap-2">
                                                        <VegDot veg={item.veg} />
                                                        <span className="font-medium text-stone-800">{item.name}</span>
                                                        <span className="text-xs text-stone-500">× {item.quantity}</span>
                                                    </div>
                                                    <span className="font-semibold text-stone-900">
                                                        {formatMoney(item.lineTotal)}
                                                    </span>
                                                </div>
                                            ))}
                                        </div>

                                        {order.customerNote && (
                                            <p className="rounded-xl bg-amber-50 px-3 py-2 text-xs text-amber-900">
                                                <strong>Note:</strong> {order.customerNote}
                                            </p>
                                        )}
                                    </motion.div>
                                )
                            })}
                        </div>

                        <div className="rounded-3xl border border-stone-200 bg-[#14110f] p-6 text-white shadow-lg">
                            <h2 className="text-sm font-bold uppercase tracking-wider text-amber-300">
                                Running Table Bill
                            </h2>
                            <div className="mt-3 space-y-1.5 text-sm">
                                <div className="flex justify-between text-stone-300">
                                    <span>Subtotal</span>
                                    <span>{formatMoney(session.subtotal)}</span>
                                </div>
                                <div className="flex justify-between text-stone-300">
                                    <span>GST / Tax ({session.taxPercent}%)</span>
                                    <span>{formatMoney(session.taxAmount)}</span>
                                </div>
                                <div className="flex justify-between border-t border-white/15 pt-2.5 text-xl font-extrabold">
                                    <span>Total Payable</span>
                                    <span className="text-amber-300">{formatMoney(session.totalAmount)}</span>
                                </div>
                            </div>
                            <p className="mt-3 text-xs text-stone-400">
                                Ask our staff for your printed bill when you&apos;re ready to pay.
                            </p>
                        </div>
                    </>
                )}
            </main>
        </div>
    )
}
