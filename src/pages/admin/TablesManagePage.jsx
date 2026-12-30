import { useEffect, useState } from 'react'
import { Plus, QrCode, RefreshCw, Trash2 } from 'lucide-react'
import AdminLayout from '../../components/AdminLayout'
import StatusBadge from '../../components/StatusBadge'
import TableQrModal from '../../components/TableQrModal'
import { api } from '../../services/api'

export default function TablesManagePage() {
    const [tables, setTables] = useState([])
    const [tableNumber, setTableNumber] = useState('')
    const [label, setLabel] = useState('')
    const [qrTable, setQrTable] = useState(null)
    const [error, setError] = useState('')
    const [saving, setSaving] = useState(false)

    const loadTables = () => {
        api.admin
            .getTables()
            .then((data) => {
                setTables(Array.isArray(data) ? data : [])
                setError('')
            })
            .catch((err) => setError(err.message))
    }

    useEffect(() => {
        let cancelled = false
        api.admin
            .getTables()
            .then((data) => {
                if (!cancelled) setTables(Array.isArray(data) ? data : [])
            })
            .catch((err) => {
                if (!cancelled) setError(err.message)
            })
        return () => {
            cancelled = true
        }
    }, [])

    const handleCreate = async (e) => {
        e.preventDefault()
        if (!tableNumber.trim()) return
        setSaving(true)
        setError('')
        try {
            await api.admin.createTable({
                tableNumber: tableNumber.trim(),
                label: label.trim(),
                active: true,
            })
            setTableNumber('')
            setLabel('')
            loadTables()
        } catch (err) {
            setError(err.message)
        } finally {
            setSaving(false)
        }
    }

    const handleRegenerate = async (id) => {
        try {
            const updated = await api.admin.regenerateQr(id)
            setTables((prev) => prev.map((t) => (t.id === id ? updated : t)))
        } catch (err) {
            setError(err.message)
        }
    }

    const handleDelete = async (id) => {
        try {
            await api.admin.deleteTable(id)
            setTables((prev) => prev.filter((t) => t.id !== id))
        } catch (err) {
            setError(err.message)
        }
    }

    return (
        <AdminLayout
            title="Tables & QR Stickers"
            subtitle="Create tables and download printable QR codes for guests to scan."
        >
            {error && (
                <div className="mb-4 rounded-xl border border-rose-200 bg-rose-50 px-4 py-2.5 text-sm text-rose-700">
                    {error}
                </div>
            )}

            <form
                onSubmit={handleCreate}
                className="mb-6 grid grid-cols-1 gap-3 rounded-2xl border border-stone-200 bg-white p-5 shadow-xs sm:grid-cols-[1fr_1fr_auto]"
            >
                <input
                    type="text"
                    required
                    value={tableNumber}
                    onChange={(e) => setTableNumber(e.target.value)}
                    placeholder="Table number (e.g. T7)"
                    className="rounded-xl border border-stone-200 px-3.5 py-2.5 text-sm outline-none focus:border-amber-500"
                />
                <input
                    type="text"
                    value={label}
                    onChange={(e) => setLabel(e.target.value)}
                    placeholder="Label (e.g. Rooftop Window)"
                    className="rounded-xl border border-stone-200 px-3.5 py-2.5 text-sm outline-none focus:border-amber-500"
                />
                <button
                    type="submit"
                    disabled={saving}
                    className="btn-amber inline-flex items-center justify-center gap-1.5 rounded-xl px-5 py-2.5 text-sm font-bold cursor-pointer"
                >
                    <Plus className="h-4 w-4" />
                    Add Table
                </button>
            </form>

            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
                {tables.map((t) => (
                    <div key={t.id} className="rounded-2xl border border-stone-200 bg-white p-5 shadow-xs space-y-4">
                        <div className="flex items-start justify-between">
                            <div>
                                <h3 className="text-xl font-extrabold text-stone-900">Table {t.tableNumber}</h3>
                                <p className="text-xs text-stone-500">{t.label || 'Dine-In'}</p>
                            </div>
                            <StatusBadge status={t.status} />
                        </div>

                        <p className="truncate rounded-lg bg-stone-100 px-3 py-1.5 text-[11px] font-mono text-stone-600">
                            /table/{t.qrToken}
                        </p>

                        <div className="flex items-center gap-2">
                            <button
                                type="button"
                                onClick={() => setQrTable(t)}
                                className="btn-amber flex-1 inline-flex items-center justify-center gap-1.5 rounded-xl py-2.5 text-xs font-bold cursor-pointer"
                            >
                                <QrCode className="h-4 w-4" />
                                View QR Code
                            </button>
                            <button
                                type="button"
                                onClick={() => handleRegenerate(t.id)}
                                title="Regenerate QR Token"
                                className="rounded-xl border border-stone-200 p-2.5 text-stone-600 hover:bg-stone-50 cursor-pointer"
                            >
                                <RefreshCw className="h-4 w-4" />
                            </button>
                            <button
                                type="button"
                                onClick={() => handleDelete(t.id)}
                                title="Delete Table"
                                className="rounded-xl border border-rose-200 p-2.5 text-rose-600 hover:bg-rose-50 cursor-pointer"
                            >
                                <Trash2 className="h-4 w-4" />
                            </button>
                        </div>
                    </div>
                ))}
            </div>

            <TableQrModal table={qrTable} onClose={() => setQrTable(null)} />
        </AdminLayout>
    )
}
