import { useRef } from 'react'
import { motion, useMotionTemplate, useMotionValue, useSpring } from 'framer-motion'

/**
 * Interactive 3D perspective tilt card with cursor-tracking specular glare.
 * Inner elements with style={{ transform: 'translateZ(30px)' }} visibly pop out in 3D.
 */
export default function Tilt3DCard({
    children,
    className = '',
    maxTilt = 12,
    glare = true,
    glareColor = 'rgba(251, 191, 36, 0.22)',
}) {
    const ref = useRef(null)
    const rawX = useMotionValue(0)
    const rawY = useMotionValue(0)
    const glareX = useMotionValue(50)
    const glareY = useMotionValue(50)
    const glareOpacity = useMotionValue(0)

    const springConfig = { stiffness: 260, damping: 22, mass: 0.6 }
    const rotateX = useSpring(rawX, springConfig)
    const rotateY = useSpring(rawY, springConfig)
    const smoothOpacity = useSpring(glareOpacity, { stiffness: 220, damping: 26 })

    const glareBg = useMotionTemplate`radial-gradient(circle at ${glareX}% ${glareY}%, ${glareColor}, transparent 60%)`

    const handleMove = (e) => {
        const el = ref.current
        if (!el) return
        const rect = el.getBoundingClientRect()
        const px = (e.clientX - rect.left) / rect.width
        const py = (e.clientY - rect.top) / rect.height
        rawY.set((px - 0.5) * 2 * maxTilt)
        rawX.set(-(py - 0.5) * 2 * maxTilt)
        glareX.set(px * 100)
        glareY.set(py * 100)
        glareOpacity.set(1)
    }

    const handleLeave = () => {
        rawX.set(0)
        rawY.set(0)
        glareOpacity.set(0)
    }

    return (
        <div style={{ perspective: '1100px' }} className="h-full">
            <motion.div
                ref={ref}
                onMouseMove={handleMove}
                onMouseLeave={handleLeave}
                style={{
                    rotateX,
                    rotateY,
                    transformStyle: 'preserve-3d',
                }}
                className={`relative h-full will-change-transform ${className}`}
            >
                {children}
                {glare && (
                    <motion.div
                        aria-hidden="true"
                        style={{ background: glareBg, opacity: smoothOpacity }}
                        className="pointer-events-none absolute inset-0 rounded-[inherit] z-20 transition-opacity"
                    />
                )}
            </motion.div>
        </div>
    )
}
