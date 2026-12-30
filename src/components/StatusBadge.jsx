const STYLES = {
    NEW: 'bg-amber-100 text-amber-800 border-amber-200',
    PREPARING: 'bg-sky-100 text-sky-800 border-sky-200',
    READY: 'bg-emerald-100 text-emerald-800 border-emerald-200',
    SERVED: 'bg-stone-100 text-stone-700 border-stone-200',
    CANCELLED: 'bg-rose-100 text-rose-700 border-rose-200',
    AVAILABLE: 'bg-emerald-100 text-emerald-800 border-emerald-200',
    OCCUPIED: 'bg-orange-100 text-orange-800 border-orange-200',
    OPEN: 'bg-amber-100 text-amber-800 border-amber-200',
    PAID: 'bg-emerald-100 text-emerald-800 border-emerald-200',
}

export default function StatusBadge({ status }) {
    const key = String(status || '').toUpperCase()
    const classes = STYLES[key] || 'bg-stone-100 text-stone-700 border-stone-200'
    return (
        <span
            className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-[11px] font-semibold tracking-wide ${classes}`}
        >
            {key}
        </span>
    )
}
