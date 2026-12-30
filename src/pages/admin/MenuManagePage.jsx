import { useEffect, useRef, useState } from 'react'
import { ImagePlus, Link2, Loader2, Plus, Trash2, Upload, X } from 'lucide-react'
import AdminLayout from '../../components/AdminLayout'
import VegDot from '../../components/VegDot'
import { formatMoney, resolveImageUrl } from '../../constants'
import { api } from '../../services/api'

const EMPTY_ITEM = {
    categoryId: '',
    name: '',
    description: '',
    price: '',
    veg: true,
    imageUrl: '',
    bestSeller: false,
    prepTimeMinutes: 15,
}

/**
 * Resizes and compresses large photos on the client so uploads are fast
 * and stay lightweight in PostgreSQL (typically 80-150 KB per dish photo).
 */
async function compressImageFile(file) {
    if (file.type === 'image/gif' || file.size < 250 * 1024) {
        return file
    }
    return new Promise((resolve) => {
        const img = new Image()
        const objectUrl = URL.createObjectURL(file)
        img.onload = () => {
            URL.revokeObjectURL(objectUrl)
            const maxDim = 1000
            let { width, height } = img
            if (width > maxDim || height > maxDim) {
                const ratio = Math.min(maxDim / width, maxDim / height)
                width = Math.round(width * ratio)
                height = Math.round(height * ratio)
            }
            const canvas = document.createElement('canvas')
            canvas.width = width
            canvas.height = height
            const ctx = canvas.getContext('2d')
            ctx.drawImage(img, 0, 0, width, height)
            canvas.toBlob(
                (blob) => {
                    if (!blob || blob.size >= file.size) {
                        resolve(file)
                        return
                    }
                    const baseName = file.name.replace(/\.[^.]+$/, '') || 'dish'
                    resolve(new File([blob], `${baseName}.jpg`, { type: 'image/jpeg' }))
                },
                'image/jpeg',
                0.82,
            )
        }
        img.onerror = () => {
            URL.revokeObjectURL(objectUrl)
            resolve(file)
        }
        img.src = objectUrl
    })
}

export default function MenuManagePage() {
    const fileInputRef = useRef(null)
    const [categories, setCategories] = useState([])
    const [items, setItems] = useState([])
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState('')

    const [catName, setCatName] = useState('')
    const [form, setForm] = useState(EMPTY_ITEM)
    const [imageMode, setImageMode] = useState('upload') // upload | url
    const [uploading, setUploading] = useState(false)
    const [saving, setSaving] = useState(false)

    const loadAll = async () => {
        try {
            const [cats, menuItems] = await Promise.all([
                api.admin.getCategories(),
                api.admin.getMenuItems(),
            ])
            setCategories(cats)
            setItems(menuItems)
            if (!form.categoryId && cats.length > 0) {
                setForm((prev) => ({ ...prev, categoryId: String(cats[0].id) }))
            }
            setError('')
        } catch (err) {
            setError(err.message)
        } finally {
            setLoading(false)
        }
    }

    useEffect(() => {
        let cancelled = false
        Promise.all([api.admin.getCategories(), api.admin.getMenuItems()])
            .then(([cats, menuItems]) => {
                if (cancelled) return
                setCategories(cats)
                setItems(menuItems)
                if (cats.length > 0) {
                    setForm((prev) => (prev.categoryId ? prev : { ...prev, categoryId: String(cats[0].id) }))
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
    }, [])

    const handleFileSelect = async (e) => {
        const file = e.target.files?.[0]
        if (!file) return
        if (!file.type.startsWith('image/')) {
            setError('Please select a valid image file (JPEG, PNG, WebP, or GIF).')
            return
        }
        if (file.size > 10 * 1024 * 1024) {
            setError('Please choose an image smaller than 10 MB.')
            return
        }

        setUploading(true)
        setError('')
        try {
            const compressed = await compressImageFile(file)
            const uploaded = await api.admin.uploadImage(compressed)
            setForm((prev) => ({ ...prev, imageUrl: uploaded.url }))
        } catch (err) {
            setError(err.message || 'Image upload failed.')
        } finally {
            setUploading(false)
            if (fileInputRef.current) fileInputRef.current.value = ''
        }
    }

    const handleAddCategory = async (e) => {
        e.preventDefault()
        if (!catName.trim()) return
        setError('')
        try {
            await api.admin.createCategory({ name: catName.trim(), sortOrder: categories.length + 1, active: true })
            setCatName('')
            loadAll()
        } catch (err) {
            setError(err.message)
        }
    }

    const handleAddItem = async (e) => {
        e.preventDefault()
        setSaving(true)
        setError('')
        try {
            await api.admin.createMenuItem({
                categoryId: Number(form.categoryId),
                name: form.name.trim(),
                description: form.description.trim(),
                price: Number(form.price),
                veg: form.veg,
                imageUrl: form.imageUrl.trim(),
                available: true,
                bestSeller: form.bestSeller,
                prepTimeMinutes: Number(form.prepTimeMinutes) || 15,
            })
            setForm((prev) => ({ ...EMPTY_ITEM, categoryId: prev.categoryId }))
            loadAll()
        } catch (err) {
            setError(err.message)
        } finally {
            setSaving(false)
        }
    }

    const handleToggleAvailable = async (item) => {
        try {
            const updated = await api.admin.setAvailability(item.id, !item.available)
            setItems((prev) => prev.map((i) => (i.id === item.id ? updated : i)))
        } catch (err) {
            setError(err.message)
        }
    }

    const handleDeleteItem = async (id) => {
        try {
            await api.admin.deleteMenuItem(id)
            setItems((prev) => prev.filter((i) => i.id !== id))
        } catch (err) {
            setError(err.message)
        }
    }

    return (
        <AdminLayout
            title="Menu Management"
            subtitle="Add categories, upload dish photos, and instantly toggle Sold Out items."
        >
            {error && (
                <div className="mb-4 rounded-xl border border-rose-200 bg-rose-50 px-4 py-2.5 text-sm text-rose-700">
                    {error}
                </div>
            )}

            <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
                {/* Left Column: Add Category + Add Dish */}
                <div className="space-y-6">
                    <form onSubmit={handleAddCategory} className="rounded-2xl border border-stone-200 bg-white p-5 shadow-xs space-y-3">
                        <h2 className="text-sm font-extrabold text-stone-900">Categories</h2>
                        <div className="flex flex-wrap gap-1.5">
                            {categories.map((c) => (
                                <span
                                    key={c.id}
                                    className="rounded-full bg-amber-50 border border-amber-200 px-3 py-1 text-xs font-semibold text-amber-900"
                                >
                                    {c.name}
                                </span>
                            ))}
                        </div>
                        <div className="flex gap-2">
                            <input
                                type="text"
                                value={catName}
                                onChange={(e) => setCatName(e.target.value)}
                                placeholder="New category (e.g. Soups)"
                                className="flex-1 rounded-xl border border-stone-200 px-3 py-2 text-sm outline-none focus:border-amber-500"
                            />
                            <button
                                type="submit"
                                className="btn-amber rounded-xl px-3.5 py-2 text-xs font-bold cursor-pointer"
                            >
                                <Plus className="h-4 w-4" />
                            </button>
                        </div>
                    </form>

                    <form onSubmit={handleAddItem} className="rounded-2xl border border-stone-200 bg-white p-5 shadow-xs space-y-3">
                        <h2 className="text-sm font-extrabold text-stone-900">Add New Dish</h2>
                        <select
                            required
                            value={form.categoryId}
                            onChange={(e) => setForm({ ...form, categoryId: e.target.value })}
                            className="w-full rounded-xl border border-stone-200 px-3 py-2 text-sm outline-none focus:border-amber-500"
                        >
                            {categories.map((c) => (
                                <option key={c.id} value={c.id}>
                                    {c.name}
                                </option>
                            ))}
                        </select>
                        <input
                            type="text"
                            required
                            value={form.name}
                            onChange={(e) => setForm({ ...form, name: e.target.value })}
                            placeholder="Dish name"
                            className="w-full rounded-xl border border-stone-200 px-3 py-2 text-sm outline-none focus:border-amber-500"
                        />
                        <textarea
                            rows={2}
                            value={form.description}
                            onChange={(e) => setForm({ ...form, description: e.target.value })}
                            placeholder="Short tasty description"
                            className="w-full rounded-xl border border-stone-200 px-3 py-2 text-sm outline-none focus:border-amber-500"
                        />
                        <div className="grid grid-cols-2 gap-2">
                            <input
                                type="number"
                                step="0.01"
                                min="1"
                                required
                                value={form.price}
                                onChange={(e) => setForm({ ...form, price: e.target.value })}
                                placeholder="Price (₹)"
                                className="rounded-xl border border-stone-200 px-3 py-2 text-sm outline-none focus:border-amber-500"
                            />
                            <input
                                type="number"
                                min="1"
                                value={form.prepTimeMinutes}
                                onChange={(e) => setForm({ ...form, prepTimeMinutes: e.target.value })}
                                placeholder="Prep min"
                                className="rounded-xl border border-stone-200 px-3 py-2 text-sm outline-none focus:border-amber-500"
                            />
                        </div>

                        {/* Dish Image Upload OR URL Toggle */}
                        <div className="space-y-2 rounded-xl border border-stone-200 bg-stone-50/70 p-3">
                            <div className="flex items-center justify-between">
                                <span className="text-xs font-bold text-stone-700">Dish Photo</span>
                                <div className="inline-flex rounded-lg bg-white p-0.5 border border-stone-200 text-[11px] font-bold">
                                    <button
                                        type="button"
                                        onClick={() => setImageMode('upload')}
                                        className={`inline-flex items-center gap-1 rounded-md px-2 py-1 cursor-pointer ${
                                            imageMode === 'upload'
                                                ? 'bg-stone-900 text-white'
                                                : 'text-stone-600 hover:text-stone-900'
                                        }`}
                                    >
                                        <Upload className="h-3 w-3" />
                                        Upload
                                    </button>
                                    <button
                                        type="button"
                                        onClick={() => setImageMode('url')}
                                        className={`inline-flex items-center gap-1 rounded-md px-2 py-1 cursor-pointer ${
                                            imageMode === 'url'
                                                ? 'bg-stone-900 text-white'
                                                : 'text-stone-600 hover:text-stone-900'
                                        }`}
                                    >
                                        <Link2 className="h-3 w-3" />
                                        URL
                                    </button>
                                </div>
                            </div>

                            {imageMode === 'upload' ? (
                                <div>
                                    <input
                                        ref={fileInputRef}
                                        type="file"
                                        accept="image/jpeg,image/png,image/webp,image/gif"
                                        onChange={handleFileSelect}
                                        className="hidden"
                                    />
                                    <button
                                        type="button"
                                        disabled={uploading}
                                        onClick={() => fileInputRef.current?.click()}
                                        className="flex w-full items-center justify-center gap-2 rounded-xl border-2 border-dashed border-amber-300 bg-white px-3 py-4 text-xs font-bold text-stone-700 hover:border-orange-500 hover:bg-amber-50 transition-colors cursor-pointer disabled:opacity-60"
                                    >
                                        {uploading ? (
                                            <>
                                                <Loader2 className="h-4 w-4 animate-spin text-orange-600" />
                                                Uploading photo...
                                            </>
                                        ) : (
                                            <>
                                                <ImagePlus className="h-4 w-4 text-orange-600" />
                                                Choose Dish Image (JPG, PNG, WebP)
                                            </>
                                        )}
                                    </button>
                                </div>
                            ) : (
                                <input
                                    type="url"
                                    value={form.imageUrl}
                                    onChange={(e) => setForm({ ...form, imageUrl: e.target.value })}
                                    placeholder="https://example.com/dish.jpg"
                                    className="w-full rounded-xl border border-stone-200 bg-white px-3 py-2 text-sm outline-none focus:border-amber-500"
                                />
                            )}

                            {/* Live Image Preview */}
                            {form.imageUrl && (
                                <div className="relative overflow-hidden rounded-xl border border-stone-200 bg-white">
                                    <img
                                        src={resolveImageUrl(form.imageUrl)}
                                        alt="Dish preview"
                                        className="h-32 w-full object-cover"
                                    />
                                    <button
                                        type="button"
                                        onClick={() => setForm((prev) => ({ ...prev, imageUrl: '' }))}
                                        title="Remove photo"
                                        className="absolute right-2 top-2 rounded-full bg-black/65 p-1 text-white hover:bg-rose-600 cursor-pointer"
                                    >
                                        <X className="h-3.5 w-3.5" />
                                    </button>
                                </div>
                            )}
                        </div>

                        <div className="flex items-center gap-4 text-xs font-semibold text-stone-700">
                            <label className="inline-flex items-center gap-1.5 cursor-pointer">
                                <input
                                    type="checkbox"
                                    checked={form.veg}
                                    onChange={(e) => setForm({ ...form, veg: e.target.checked })}
                                />
                                Veg
                            </label>
                            <label className="inline-flex items-center gap-1.5 cursor-pointer">
                                <input
                                    type="checkbox"
                                    checked={form.bestSeller}
                                    onChange={(e) => setForm({ ...form, bestSeller: e.target.checked })}
                                />
                                Best Seller
                            </label>
                        </div>
                        <button
                            type="submit"
                            disabled={saving || uploading}
                            className="btn-amber w-full rounded-xl py-2.5 text-sm font-bold cursor-pointer"
                        >
                            {saving ? 'Saving...' : uploading ? 'Wait for Upload...' : 'Add Dish to Menu'}
                        </button>
                    </form>
                </div>

                {/* Right Column: Menu List */}
                <div className="lg:col-span-2 rounded-2xl border border-stone-200 bg-white shadow-xs overflow-hidden">
                    <div className="border-b border-stone-100 px-5 py-4 flex items-center justify-between">
                        <h2 className="text-sm font-extrabold text-stone-900">All Dishes ({items.length})</h2>
                    </div>

                    {loading ? (
                        <p className="py-12 text-center text-sm text-stone-500">Loading menu...</p>
                    ) : (
                        <div className="divide-y divide-stone-100">
                            {items.map((item) => (
                                <div key={item.id} className="flex flex-wrap items-center justify-between gap-3 px-5 py-3.5">
                                    <div className="flex items-center gap-3 min-w-0">
                                        <div className="h-12 w-12 shrink-0 overflow-hidden rounded-xl bg-stone-100">
                                            {item.imageUrl && (
                                                <img
                                                    src={resolveImageUrl(item.imageUrl)}
                                                    alt={item.name}
                                                    className="h-full w-full object-cover"
                                                />
                                            )}
                                        </div>
                                        <div className="min-w-0">
                                            <div className="flex items-center gap-2">
                                                <VegDot veg={item.veg} />
                                                <p className="truncate text-sm font-bold text-stone-900">{item.name}</p>
                                                {item.bestSeller && (
                                                    <span className="rounded-full bg-amber-100 px-2 py-0.5 text-[10px] font-bold text-amber-800">
                                                        Best
                                                    </span>
                                                )}
                                            </div>
                                            <p className="text-xs text-stone-500">
                                                {item.categoryName} • {formatMoney(item.price)} • {item.prepTimeMinutes} min
                                            </p>
                                        </div>
                                    </div>

                                    <div className="flex items-center gap-2">
                                        <button
                                            type="button"
                                            onClick={() => handleToggleAvailable(item)}
                                            className={`rounded-full px-3 py-1 text-xs font-bold cursor-pointer ${
                                                item.available
                                                    ? 'bg-emerald-100 text-emerald-800 hover:bg-emerald-200'
                                                    : 'bg-rose-100 text-rose-700 hover:bg-rose-200'
                                            }`}
                                        >
                                            {item.available ? 'Available' : 'Sold Out'}
                                        </button>
                                        <button
                                            type="button"
                                            onClick={() => handleDeleteItem(item.id)}
                                            className="rounded-lg p-1.5 text-stone-400 hover:bg-rose-50 hover:text-rose-600 cursor-pointer"
                                            aria-label={`Delete ${item.name}`}
                                        >
                                            <Trash2 className="h-4 w-4" />
                                        </button>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            </div>
        </AdminLayout>
    )
}
