import { useEffect, useState } from 'react'
import { Plus, Trash2 } from 'lucide-react'
import AdminLayout from '../../components/AdminLayout'
import { api } from '../../services/api'

export default function StaffManagePage() {
    const [staff, setStaff] = useState([])
    const [name, setName] = useState('')
    const [email, setEmail] = useState('')
    const [password, setPassword] = useState('')
    const [saving, setSaving] = useState(false)
    const [error, setError] = useState('')

    const loadStaff = () => {
        api.admin
            .getStaff()
            .then((data) => {
                setStaff(Array.isArray(data) ? data : [])
                setError('')
            })
            .catch((err) => setError(err.message))
    }

    useEffect(() => {
        let cancelled = false
        api.admin
            .getStaff()
            .then((data) => {
                if (!cancelled) setStaff(Array.isArray(data) ? data : [])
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
        setSaving(true)
        setError('')
        try {
            await api.admin.createStaff({ name: name.trim(), email: email.trim(), password })
            setName('')
            setEmail('')
            setPassword('')
            loadStaff()
        } catch (err) {
            setError(err.message)
        } finally {
            setSaving(false)
        }
    }

    const handleDelete = async (id) => {
        try {
            await api.admin.deleteStaff(id)
            setStaff((prev) => prev.filter((s) => s.id !== id))
        } catch (err) {
            setError(err.message)
        }
    }

    return (
        <AdminLayout
            title="Staff Accounts"
            subtitle="Manage kitchen and floor staff logins."
        >
            {error && (
                <div className="mb-4 rounded-xl border border-rose-200 bg-rose-50 px-4 py-2.5 text-sm text-rose-700">
                    {error}
                </div>
            )}

            <form
                onSubmit={handleCreate}
                className="mb-6 grid grid-cols-1 gap-3 rounded-2xl border border-stone-200 bg-white p-5 shadow-xs sm:grid-cols-4"
            >
                <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Full name"
                    className="rounded-xl border border-stone-200 px-3.5 py-2.5 text-sm outline-none focus:border-amber-500"
                />
                <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="Email address"
                    className="rounded-xl border border-stone-200 px-3.5 py-2.5 text-sm outline-none focus:border-amber-500"
                />
                <input
                    type="password"
                    required
                    minLength={6}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Password (min 6)"
                    className="rounded-xl border border-stone-200 px-3.5 py-2.5 text-sm outline-none focus:border-amber-500"
                />
                <button
                    type="submit"
                    disabled={saving}
                    className="btn-amber inline-flex items-center justify-center gap-1.5 rounded-xl px-4 py-2.5 text-sm font-bold cursor-pointer"
                >
                    <Plus className="h-4 w-4" />
                    Add Staff
                </button>
            </form>

            <div className="rounded-2xl border border-stone-200 bg-white shadow-xs divide-y divide-stone-100">
                {staff.length === 0 ? (
                    <p className="py-10 text-center text-sm text-stone-500">No staff accounts yet.</p>
                ) : (
                    staff.map((person) => (
                        <div key={person.id} className="flex items-center justify-between gap-3 px-5 py-4">
                            <div>
                                <p className="text-sm font-bold text-stone-900">{person.name}</p>
                                <p className="text-xs text-stone-500">{person.email}</p>
                            </div>
                            <button
                                type="button"
                                onClick={() => handleDelete(person.id)}
                                className="rounded-lg p-2 text-stone-400 hover:bg-rose-50 hover:text-rose-600 cursor-pointer"
                            >
                                <Trash2 className="h-4 w-4" />
                            </button>
                        </div>
                    ))
                )}
            </div>
        </AdminLayout>
    )
}
