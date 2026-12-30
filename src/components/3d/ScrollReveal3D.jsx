import { motion } from 'framer-motion'

/**
 * Dimensional scroll-triggered reveal that tilts up from 3D perspective as it enters the viewport.
 */
export default function ScrollReveal3D({
    children,
    className = '',
    delay = 0,
    distance = 44,
    tilt = 14,
}) {
    return (
        <div style={{ perspective: '1200px' }} className={className}>
            <motion.div
                initial={{ opacity: 0, y: distance, rotateX: tilt, scale: 0.96 }}
                whileInView={{ opacity: 1, y: 0, rotateX: 0, scale: 1 }}
                viewport={{ once: true, amount: 0.16 }}
                transition={{
                    duration: 0.65,
                    delay,
                    ease: [0.22, 1, 0.36, 1],
                }}
                style={{ transformStyle: 'preserve-3d' }}
                className="will-change-transform"
            >
                {children}
            </motion.div>
        </div>
    )
}
