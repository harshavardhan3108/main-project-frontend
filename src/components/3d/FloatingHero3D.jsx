import { useRef } from 'react'
import { motion, useMotionValue, useSpring, useTransform } from 'framer-motion'
import { Clock, Flame, Sparkles } from 'lucide-react'

/**
 * 3D interactive hero centerpiece:
 * - Combines scroll-linked depth (parallax Y, scale, tilt) with real-time mouse gimbal 3D rotation
 * - Subtle orbiting 3D ring + floating depth chips suspended in preserve-3d space
 */
export default function FloatingHero3D({ scrollYProgress }) {
    const stageRef = useRef(null)
    const mouseX = useMotionValue(0)
    const mouseY = useMotionValue(0)

    const springCfg = { stiffness: 140, damping: 18 }
    const tiltY = useSpring(useTransform(mouseX, [-0.5, 0.5], [-14, 14]), springCfg)
    const tiltX = useSpring(useTransform(mouseY, [-0.5, 0.5], [12, -12]), springCfg)

    const scrollY = useTransform(scrollYProgress, [0, 1], [0, 120])
    const scrollScale = useTransform(scrollYProgress, [0, 1], [1, 1.1])
    const scrollRotateZ = useTransform(scrollYProgress, [0, 1], [0, 8])

    const handleMove = (e) => {
        const el = stageRef.current
        if (!el) return
        const rect = el.getBoundingClientRect()
        mouseX.set((e.clientX - rect.left) / rect.width - 0.5)
        mouseY.set((e.clientY - rect.top) / rect.height - 0.5)
    }

    const handleLeave = () => {
        mouseX.set(0)
        mouseY.set(0)
    }

    return (
        <div
            ref={stageRef}
            onMouseMove={handleMove}
            onMouseLeave={handleLeave}
            style={{ perspective: '1300px' }}
            className="relative flex w-full items-center justify-center py-4"
        >
            <motion.div
                style={{ y: scrollY, scale: scrollScale, rotateZ: scrollRotateZ, transformStyle: 'preserve-3d' }}
                className="relative w-full max-w-[560px]"
            >
                <motion.div
                    initial={{ opacity: 0, scale: 0.86, rotateY: -18 }}
                    animate={{ opacity: 1, scale: 1, rotateY: 0 }}
                    transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
                    style={{ rotateX: tiltX, rotateY: tiltY, transformStyle: 'preserve-3d' }}
                    className="relative"
                >
                    {/* Tilted 3D Orbit Ring behind the dishes */}
                    <div
                        aria-hidden="true"
                        style={{ transform: 'translateZ(-40px) rotateX(68deg)' }}
                        className="pointer-events-none absolute inset-6 rounded-full border border-amber-400/25 shadow-[0_0_60px_rgba(245,158,11,0.18)]"
                    />
                    <motion.div
                        aria-hidden="true"
                        animate={{ rotateZ: 360 }}
                        transition={{ duration: 28, repeat: Infinity, ease: 'linear' }}
                        style={{ transform: 'translateZ(-30px) rotateX(70deg)' }}
                        className="pointer-events-none absolute inset-2 rounded-full border border-dashed border-orange-400/30"
                    />

                    {/* Soft animated steam wisps */}
                    <div
                        style={{ transform: 'translateZ(20px)' }}
                        className="pointer-events-none absolute left-[34%] top-[8%] z-20 flex gap-3"
                    >
                        <span className="h-14 w-3.5 rounded-full bg-white/15 blur-md animate-steam" />
                        <span
                            className="h-16 w-4 rounded-full bg-amber-100/15 blur-md animate-steam"
                            style={{ animationDelay: '1.1s' }}
                        />
                    </div>

                    {/* Core floating gourmet dish artwork */}
                    <div className="animate-float-slow" style={{ transform: 'translateZ(35px)' }}>
                        <img
                            src="/hero-food.jpg"
                            alt="Floating gourmet biryani and smash burger"
                            className="w-full h-auto select-none rounded-full object-cover drop-shadow-[0_40px_60px_rgba(0,0,0,0.75)]"
                            style={{
                                WebkitMaskImage:
                                    'radial-gradient(ellipse 68% 68% at 50% 50%, black 52%, transparent 98%)',
                                maskImage:
                                    'radial-gradient(ellipse 68% 68% at 50% 50%, black 52%, transparent 98%)',
                            }}
                        />
                    </div>

                    {/* 3D Floating Depth Chips (popping out along the Z-axis) */}
                    <motion.div
                        animate={{ y: [0, -10, 0] }}
                        transition={{ duration: 4.4, repeat: Infinity, ease: 'easeInOut' }}
                        style={{ transform: 'translateZ(75px)' }}
                        className="hidden sm:flex absolute -left-2 bottom-10 items-center gap-2.5 rounded-2xl border border-white/15 bg-[#1e1812]/90 px-4 py-2.5 backdrop-blur-md shadow-[0_20px_40px_rgba(0,0,0,0.5)]"
                    >
                        <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-amber-500/20 text-amber-300">
                            <Clock className="h-4 w-4" />
                        </span>
                        <div className="leading-tight">
                            <p className="text-[10px] font-semibold uppercase tracking-wide text-stone-400">
                                Avg. Serve Time
                            </p>
                            <p className="text-xs font-extrabold text-white">12–18 mins</p>
                        </div>
                    </motion.div>

                    <motion.div
                        animate={{ y: [0, 10, 0] }}
                        transition={{ duration: 5.1, repeat: Infinity, ease: 'easeInOut', delay: 0.5 }}
                        style={{ transform: 'translateZ(85px)' }}
                        className="hidden sm:flex absolute right-0 top-10 items-center gap-2.5 rounded-2xl border border-white/15 bg-[#1e1812]/90 px-4 py-2.5 backdrop-blur-md shadow-[0_20px_40px_rgba(0,0,0,0.5)]"
                    >
                        <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-orange-500/20 text-orange-300">
                            <Flame className="h-4 w-4" />
                        </span>
                        <div className="leading-tight">
                            <p className="text-[10px] font-semibold uppercase tracking-wide text-stone-400">
                                Kitchen Fire
                            </p>
                            <p className="text-xs font-extrabold text-emerald-300">Fresh & Live</p>
                        </div>
                    </motion.div>

                    <motion.div
                        animate={{ y: [0, -7, 0] }}
                        transition={{ duration: 3.9, repeat: Infinity, ease: 'easeInOut', delay: 0.9 }}
                        style={{ transform: 'translateZ(90px)' }}
                        className="hidden sm:flex absolute right-6 bottom-6 items-center gap-1.5 rounded-full border border-amber-400/35 bg-gradient-to-r from-amber-500/20 to-orange-600/20 px-3.5 py-1.5 backdrop-blur-md shadow-xl"
                    >
                        <Sparkles className="h-3.5 w-3.5 text-amber-300" />
                        <span className="text-xs font-bold text-amber-100">4.9★ Rated Dining</span>
                    </motion.div>
                </motion.div>
            </motion.div>
        </div>
    )
}
