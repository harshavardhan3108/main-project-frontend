import { useEffect, useState } from 'react'
import { ExternalLink, Receipt } from 'lucide-react'
import AdminLayout from '../../components/AdminLayout'
import BillPrintModal from '../../components/BillPrintModal'
import StatusBadge from '../../components/StatusBadge'
import { formatMoney } from '../../constants'
import { api } from '../../services/api'

export default function TablesStatusPage() {
    const [tables, setTables] = useState([])
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState('')
    const [selectedBill, setSelectedBill] = useState(null)
    const [paying, setPaying] = useState(false)

    const refresh = () => {
        api.staff
            .getTables()
            .then((data) => {
                setTables(Array.isArray(data) ? data : [])
                setError('')
            })
            .catch((err) => setError(err.message))
            .finally(() => setLoading(false))
    }

    useEffect(() => {
        let cancelled = false
        const load = () => {
            api.staff
                .getTables()
                .then((data) => {
                    if (!cancelled) {
                        setTables(Array.isArray(data) ? data : [])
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
        const timer = setInterval(load, 8000)
        return () => {
            cancelled = true
            clearInterval(timer)
        }
    }, [])

    const openBill = async (sessionId) => {
        try {
            const bill = await api.staff.getBill(sessionId)
            setSelectedBill(bill)
        } catch (err) {
            setError(err.message)
        }
    }

    const handlePay = async (sessionId) => {
        setPaying(true)
        setError('')
        try {
            const paidBill = await api.staff.paySession(sessionId)
            setSelectedBill(paidBill)
            refresh()
        } catch (err) {
            setError(err.message)
        } finally {
            setPaying(false)
        }
    }

    return (
        <AdminLayout
            title="Tables & Billing"
            subtitle="Monitor live table occupancy, print combined bills, and reset tables when guests pay."
        >
            {error && (
                <div className="mb-4 rounded-xl border border-rose-200 bg-rose-50 px-4 py-2.5 text-sm text-rose-700">
                    {error}
                </div>
            )}

            {loading ? (
                <div className="py-16 text-center text-sm text-stone-500">Loading tables...</div>
            ) : (
                <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
                    {tables.map((t) => (
                        <div
                            key={t.id}
                            className={`rounded-2xl border bg-white p-5 shadow-xs transition-all ${
                                t.status === 'OCCUPIED' ? 'border-orange-300 ring-1 ring-orange-200' : 'border-stone-200'
                            }`}
                        >
                            <div className="flex items-start justify-between">
                                <div>
                                    <h3 className="text-xl font-extrabold text-stone-900">Table {t.tableNumber}</h3>
                                    <p className="text-xs text-stone-500">{t.label || 'Dine-In'}</p>
                                </div>
                                <StatusBadge status={t.status} />
                            </div>

                            {t.openSessionId ? (
                                <div className="mt-4 rounded-xl bg-amber-50/70 p-3.5 space-y-1">
                                    <div className="flex justify-between text-xs text-stone-600">
                                        <span>Session {t.openSessionCode}</span>
                                        <span>{t.openOrdersCount} order(s)</span>
                                    </div>
                                    <p className="text-xl font-extrabold text-stone-900">
                                        {formatMoney(t.openSessionTotal)}
                                    </p>
                                </div>
                            ) : (
                                <div className="mt-4 rounded-xl bg-stone-50 p-3.5 text-xs text-stone-500">
                                    Ready for next guests
                                </div>
                            )}

                            <div className="mt-4 flex gap-2">
                                {t.openSessionId ? (
                                    <button
                                        type="button"
                                        onClick={() => openBill(t.openSessionId)}
                                        className="btn-amber flex-1 inline-flex items-center justify-center gap-1.5 rounded-xl py-2.5 text-xs font-bold cursor-pointer"
                                    >
                                        <Receipt className="h-4 w-4" />
                                        View / Print Bill
                                    </button>
                                ) : (
                                    <a
                                        href={`/table/${t.qrToken}`}
                                        target="_blank"
                                        rel="noreferrer"
                                        className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-xl border border-stone-200 py-2.5 text-xs font-semibold text-stone-700 hover:bg-stone-50"
                                    >
                                        Open QR Menu
                                        <ExternalLink className="h-3.5 w-3.5" />
                                    </a>
                                )}
                            </div>
                        </div>
                    ))}
                </div>
            )}

            <BillPrintModal
                bill={selectedBill}
                paying={paying}
                onPay={handlePay}
                onClose={() => setSelectedBill(null)}
            />
        </AdminLayout>
    )
}
