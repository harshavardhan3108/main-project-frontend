import { useCallback, useEffect, useState } from 'react'
import { Check, ExternalLink, LogOut, Plus, Trash2 } from 'lucide-react'
import ConnectionBadge from '../components/ConnectionBadge'
import { useAuth } from '../context/AuthContext'
import { apiService } from '../services/api'

export default function DashboardPage() {
    const { user, logout } = useAuth()

    const [health, setHealth] = useState(null)
    const [healthLoading, setHealthLoading] = useState(true)
    const [healthError, setHealthError] = useState('')

    const [items, setItems] = useState([])
    const [itemsLoading, setItemsLoading] = useState(true)
    const [error, setError] = useState('')

    const [title, setTitle] = useState('')
    const [description, setDescription] = useState('')
    const [saving, setSaving] = useState(false)

    const loadHealth = useCallback(async () => {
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
        apiService
            .getItems()
            .then((data) => {
                if (!cancelled) {
                    setItems(Array.isArray(data) ? data : [])
                    setError('')
                }
            })
            .catch((err) => {
                if (!cancelled) {
                    setError(err.message)
                }
            })
            .finally(() => {
                if (!cancelled) {
                    setItemsLoading(false)
                }
            })
        return () => {
            cancelled = true
        }
    }, [])

    const handleCreate = async (e) => {
        e.preventDefault()
        if (!title.trim()) return
        setSaving(true)
        setError('')
        try {
            const created = await apiService.createItem({
                title: title.trim(),
                description: description.trim(),
            })
            setItems((prev) => [created, ...prev])
            setTitle('')
            setDescription('')
            loadHealth()
        } catch (err) {
            setError(err.message)
        } finally {
            setSaving(false)
        }
    }

    const handleToggle = async (id) => {
        setError('')
        try {
            const updated = await apiService.toggleItem(id)
            setItems((prev) => prev.map((item) => (item.id === id ? updated : item)))
        } catch (err) {
            setError(err.message)
        }
    }

    const handleDelete = async (id) => {
        setError('')
        try {
            await apiService.deleteItem(id)
            setItems((prev) => prev.filter((item) => item.id !== id))
            loadHealth()
        } catch (err) {
            setError(err.message)
        }
    }

    return (
        <div className="min-h-dvh bg-slate-50">
            <header className="border-b border-slate-200 bg-white">
                <div className="mx-auto flex max-w-4xl flex-wrap items-center justify-between gap-3 px-4 py-4">
                    <div>
                        <h1 className="text-lg font-bold text-slate-900">Full-Stack Dashboard</h1>
                        <p className="text-xs text-slate-500">
                            Signed in as <span className="font-medium text-slate-700">{user?.name}</span> ({user?.email})
                        </p>
                    </div>
                    <div className="flex items-center gap-2">
                        <a
                            href="/api/swagger-ui.html"
                            target="_blank"
                            rel="noreferrer"
                            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50"
                        >
                            Swagger UI
                            <ExternalLink className="h-3.5 w-3.5" />
                        </a>
                        <button
                            type="button"
                            onClick={logout}
                            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 cursor-pointer"
                        >
                            <LogOut className="h-3.5 w-3.5" />
                            Logout
                        </button>
                    </div>
                </div>
            </header>

            <main className="mx-auto max-w-4xl space-y-6 px-4 py-8">
                <ConnectionBadge
                    health={health}
                    loading={healthLoading}
                    error={healthError}
                    onRefresh={loadHealth}
                />

                {health?.database && (
                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                        <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-xs">
                            <p className="text-xs font-medium text-slate-500">Database Engine</p>
                            <p className="mt-1 text-lg font-bold text-slate-900">{health.database.database}</p>
                        </div>
                        <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-xs">
                            <p className="text-xs font-medium text-slate-500">Registered Users</p>
                            <p className="mt-1 text-lg font-bold text-slate-900">{health.database.usersCount}</p>
                        </div>
                        <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-xs">
                            <p className="text-xs font-medium text-slate-500">Total Items in DB</p>
                            <p className="mt-1 text-lg font-bold text-slate-900">{health.database.itemsCount}</p>
                        </div>
                    </div>
                )}

                <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
                    <h2 className="text-base font-bold text-slate-900">Sample CRUD (Saved in Database)</h2>
                    <p className="mt-1 text-sm text-slate-500">
                        Add, toggle, or delete items to verify your React → Spring Boot → Database connection.
                    </p>

                    {error && (
                        <div className="mt-4 rounded-lg border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-sm text-rose-700">
                            {error}
                        </div>
                    )}

                    <form onSubmit={handleCreate} className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-[1fr_1fr_auto]">
                        <input
                            type="text"
                            required
                            value={title}
                            onChange={(e) => setTitle(e.target.value)}
                            placeholder="Item title"
                            className="rounded-lg border border-slate-300 px-3.5 py-2 text-sm outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
                        />
                        <input
                            type="text"
                            value={description}
                            onChange={(e) => setDescription(e.target.value)}
                            placeholder="Description (optional)"
                            className="rounded-lg border border-slate-300 px-3.5 py-2 text-sm outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
                        />
                        <button
                            type="submit"
                            disabled={saving}
                            className="btn-primary inline-flex items-center justify-center gap-1.5 rounded-lg px-4 py-2 text-sm font-semibold cursor-pointer"
                        >
                            <Plus className="h-4 w-4" />
                            {saving ? 'Adding...' : 'Add'}
                        </button>
                    </form>

                    <div className="mt-6 divide-y divide-slate-100">
                        {itemsLoading ? (
                            <p className="py-6 text-center text-sm text-slate-500">Loading items...</p>
                        ) : items.length === 0 ? (
                            <p className="py-6 text-center text-sm text-slate-500">
                                No items yet. Add one above to test database persistence.
                            </p>
                        ) : (
                            items.map((item) => (
                                <div key={item.id} className="flex items-center justify-between gap-3 py-3">
                                    <div className="flex items-start gap-3 min-w-0">
                                        <button
                                            type="button"
                                            onClick={() => handleToggle(item.id)}
                                            aria-label={item.completed ? 'Mark incomplete' : 'Mark complete'}
                                            className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded border cursor-pointer ${
                                                item.completed
                                                    ? 'border-emerald-600 bg-emerald-600 text-white'
                                                    : 'border-slate-300 bg-white hover:border-indigo-500'
                                            }`}
                                        >
                                            {item.completed && <Check className="h-3.5 w-3.5" />}
                                        </button>
                                        <div className="min-w-0">
                                            <p
                                                className={`text-sm font-medium ${
                                                    item.completed ? 'line-through text-slate-400' : 'text-slate-900'
                                                }`}
                                            >
                                                {item.title}
                                            </p>
                                            {item.description && (
                                                <p className="text-xs text-slate-500">{item.description}</p>
                                            )}
                                        </div>
                                    </div>
                                    <button
                                        type="button"
                                        onClick={() => handleDelete(item.id)}
                                        aria-label="Delete item"
                                        className="rounded-lg p-1.5 text-slate-400 hover:bg-rose-50 hover:text-rose-600 cursor-pointer"
                                    >
                                        <Trash2 className="h-4 w-4" />
                                    </button>
                                </div>
                            ))
                        )}
                    </div>
                </section>
            </main>
        </div>
    )
}
