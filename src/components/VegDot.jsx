export default function VegDot({ veg, size = 'sm' }) {
    const dim = size === 'sm' ? 'h-3.5 w-3.5' : 'h-4 w-4'
    const dot = size === 'sm' ? 'h-1.5 w-1.5' : 'h-2 w-2'
    return (
        <span
            title={veg ? 'Vegetarian' : 'Non-Vegetarian'}
            className={`inline-flex ${dim} shrink-0 items-center justify-center rounded-[3px] border ${
                veg ? 'border-emerald-600' : 'border-rose-600'
            }`}
        >
            <span className={`${dot} rounded-full ${veg ? 'bg-emerald-600' : 'bg-rose-600'}`} />
        </span>
    )
}
