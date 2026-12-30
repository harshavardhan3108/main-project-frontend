import { useRef, useState } from 'react'
import { motion } from 'framer-motion'

const ZOOM = 2.25
const LOUPE_SIZE = 160

/**
 * Strayfoot-inspired draggable/moveable brass magnifying loupe.
 * Hover or drag across any dish photo to inspect spices, crust, and textures up close.
 */
export default function LookCloserLoupe({ imageUrl, alt, label, accent = '#ef7b13' }) {
    const containerRef = useRef(null)
    const [pos, setPos] = useState({ x: 58, y: 46 }) // percentages
    const [dragging, setDragging] = useState(false)

    const updateFromClient = (clientX, clientY) => {
        const el = containerRef.current
        if (!el) return
        const rect = el.getBoundingClientRect()
        const x = Math.max(8, Math.min(92, ((clientX - rect.left) / rect.width) * 100))
        const y = Math.max(8, Math.min(92, ((clientY - rect.top) / rect.height) * 100))
        setPos({ x, y })
    }

    const handlePointerMove = (e) => {
        if (e.pointerType === 'mouse' || dragging) {
            updateFromClient(e.clientX, e.clientY)
        }
    }

    return (
        <div
            ref={containerRef}
            onPointerDown={(e) => {
                setDragging(true)
                updateFromClient(e.clientX, e.clientY)
            }}
            onPointerUp={() => setDragging(false)}
            onPointerLeave={() => setDragging(false)}
            onPointerMove={handlePointerMove}
            className="relative mx-auto aspect-square w-full max-w-[460px] select-none touch-none cursor-crosshair"
        >
            {/* Soft dynamic color aura behind dish */}
            <motion.div
                animate={{ backgroundColor: accent }}
                transition={{ duration: 0.6 }}
                className="pointer-events-none absolute inset-10 rounded-full opacity-25 blur-3xl"
            />

            {/* Main Crisp Studio Dish Image */}
            <div className="relative h-full w-full overflow-hidden rounded-[2.25rem] border-4 border-white shadow-[0_36px_70px_-24px_rgba(26,18,13,0.38)] bg-stone-100">
                <img
                    src={imageUrl}
                    alt={alt}
                    draggable={false}
                    className="h-full w-full object-cover"
                />
            </div>

            {/* Interactive Brass Magnifier Loupe */}
            <motion.div
                animate={{ left: `${pos.x}%`, top: `${pos.y}%` }}
                transition={{ type: 'spring', stiffness: 320, damping: 28, mass: 0.4 }}
                style={{
                    width: LOUPE_SIZE,
                    height: LOUPE_SIZE,
                    transform: 'translate(-50%, -50%)',
                }}
                className="pointer-events-none absolute z-20"
            >
                {/* Floating texture pill above loupe */}
                {label && (
                    <div className="absolute -top-8 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-full bg-[#1a120d] px-3 py-1 text-[11px] font-bold text-white shadow-lg">
                        {label}
                    </div>
                )}

                {/* Brushed brass circular ring */}
                <div className="brass-bezel h-full w-full rounded-full p-[7px]">
                    <div
                        className="relative h-full w-full overflow-hidden rounded-full bg-stone-900 shadow-inner"
                        style={{
                            backgroundImage: `url(${imageUrl})`,
                            backgroundRepeat: 'no-repeat',
                            backgroundSize: `${ZOOM * 100}%`,
                            backgroundPosition: `${pos.x}% ${pos.y}%`,
                        }}
                    >
                        {/* Curved glass reflection highlight */}
                        <div className="absolute inset-0 rounded-full bg-[radial-gradient(circle_at_30%_25%,rgba(255,255,255,0.4),transparent_48%)]" />
                    </div>
                </div>

                {/* Tactile cord tassel hanging off bottom of loupe */}
                <div className="mx-auto flex flex-col items-center -mt-0.5">
                    <span className="h-8 w-1 rounded-full bg-gradient-to-b from-orange-600 via-amber-400 to-orange-700 shadow" />
                    <span className="h-2.5 w-2.5 rounded-full bg-[#1a120d]" />
                </div>
            </motion.div>

            {/* Hint badge */}
            <div className="pointer-events-none absolute bottom-4 left-4 rounded-full bg-white/90 px-3 py-1 text-[10px] font-extrabold uppercase tracking-wider text-stone-700 shadow backdrop-blur-sm">
                Move or drag lens to inspect
            </div>
        </div>
    )
}
