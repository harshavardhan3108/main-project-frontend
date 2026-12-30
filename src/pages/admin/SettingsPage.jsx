import { useEffect, useState } from 'react'
import { Check, Save } from 'lucide-react'
import AdminLayout from '../../components/AdminLayout'
import { api } from '../../services/api'

export default function SettingsPage() {
    const [form, setForm] = useState({
        restaurantName: '',
        tagline: '',
        address: '',
        phone: '',
        taxPercent: '5.00',
        currencySymbol: '₹',
    })
    const [saving, setSaving] = useState(false)
    const [saved, setSaved] = useState(false)
    const [error, setError] = useState('')

    useEffect(() => {
        let cancelled = false
        api.admin
            .getSettings()
            .then((data) => {
                if (!cancelled && data) {
                    setForm({
                        restaurantName: data.restaurantName || '',
                        tagline: data.tagline || '',
                        address: data.address || '',
                        phone: data.phone || '',
                        taxPercent: String(data.taxPercent ?? '5.00'),
                        currencySymbol: data.currencySymbol || '₹',
                    })
                }
            })
            .catch((err) => {
                if (!cancelled) setError(err.message)
            })
        return () => {
            cancelled = true
        }
    }, [])

    const handleSubmit = async (e) => {
        e.preventDefault()
        setSaving(true)
        setSaved(false)
        setError('')
        try {
            await api.admin.updateSettings({
                ...form,
                taxPercent: Number(form.taxPercent),
            })
            setSaved(true)
        } catch (err) {
            setError(err.message)
        } finally {
            setSaving(false)
        }
    }

    return (
        <AdminLayout
            title="Restaurant Settings"
            subtitle="Customize restaurant details, GST/tax rate, and receipt header."
        >
            <form
                onSubmit={handleSubmit}
                className="max-w-xl space-y-4 rounded-2xl border border-stone-200 bg-white p-6 shadow-xs"
            >
                {error && (
                    <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-2.5 text-sm text-rose-700">
                        {error}
                    </div>
                )}
                {saved && (
                    <div className="inline-flex w-full items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-sm text-emerald-800">
                        <Check className="h-4 w-4" />
                        Settings saved successfully!
                    </div>
                )}

                <div>
                    <label className="mb-1 block text-xs font-semibold text-stone-600">Restaurant Name</label>
                    <input
                        type="text"
                        required
                        value={form.restaurantName}
                        onChange={(e) => setForm({ ...form, restaurantName: e.target.value })}
                        className="w-full rounded-xl border border-stone-200 px-3.5 py-2.5 text-sm outline-none focus:border-amber-500"
                    />
                </div>
                <div>
                    <label className="mb-1 block text-xs font-semibold text-stone-600">Tagline</label>
                    <input
                        type="text"
                        value={form.tagline}
                        onChange={(e) => setForm({ ...form, tagline: e.target.value })}
                        className="w-full rounded-xl border border-stone-200 px-3.5 py-2.5 text-sm outline-none focus:border-amber-500"
                    />
                </div>
                <div>
                    <label className="mb-1 block text-xs font-semibold text-stone-600">Address</label>
                    <input
                        type="text"
                        value={form.address}
                        onChange={(e) => setForm({ ...form, address: e.target.value })}
                        className="w-full rounded-xl border border-stone-200 px-3.5 py-2.5 text-sm outline-none focus:border-amber-500"
                    />
                </div>
                <div>
                    <label className="mb-1 block text-xs font-semibold text-stone-600">Phone</label>
                    <input
                        type="text"
                        value={form.phone}
                        onChange={(e) => setForm({ ...form, phone: e.target.value })}
                        className="w-full rounded-xl border border-stone-200 px-3.5 py-2.5 text-sm outline-none focus:border-amber-500"
                    />
                </div>
                <div className="grid grid-cols-2 gap-3">
                    <div>
                        <label className="mb-1 block text-xs font-semibold text-stone-600">GST / Tax (%)</label>
                        <input
                            type="number"
                            step="0.01"
                            min="0"
                            max="50"
                            required
                            value={form.taxPercent}
                            onChange={(e) => setForm({ ...form, taxPercent: e.target.value })}
                            className="w-full rounded-xl border border-stone-200 px-3.5 py-2.5 text-sm outline-none focus:border-amber-500"
                        />
                    </div>
                    <div>
                        <label className="mb-1 block text-xs font-semibold text-stone-600">Currency Symbol</label>
                        <input
                            type="text"
                            maxLength={4}
                            required
                            value={form.currencySymbol}
                            onChange={(e) => setForm({ ...form, currencySymbol: e.target.value })}
                            className="w-full rounded-xl border border-stone-200 px-3.5 py-2.5 text-sm outline-none focus:border-amber-500"
                        />
                    </div>
                </div>

                <button
                    type="submit"
                    disabled={saving}
                    className="btn-amber inline-flex items-center gap-2 rounded-xl px-6 py-2.5 text-sm font-bold cursor-pointer"
                >
                    <Save className="h-4 w-4" />
                    {saving ? 'Saving...' : 'Save Settings'}
                </button>
            </form>
        </AdminLayout>
    )
}
