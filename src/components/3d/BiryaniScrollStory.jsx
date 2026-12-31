import { useRef, useState } from 'react'
import {
    AnimatePresence,
    motion,
    useMotionValueEvent,
    useScroll,
    useSpring,
    useTransform,
} from 'framer-motion'
import { ArrowRight, ChevronDown, Flame } from 'lucide-react'
import { formatMoney } from '../../constants'

const COOKING_STEPS = [
    {
        id: 'stove',
        num: '01',
        label: 'Gas Stove',
        title: 'IGNITE THE FLAME.',
        desc: 'A compact high-output brass burner clicks alive with a clean blue flame — low heat control for authentic dum cooking.',
        at: 0.06,
    },
    {
        id: 'handi',
        num: '02',
        label: 'Clay Handi',
        title: 'SET THE CLAY HANDI.',
        desc: 'Thick seasoned terracotta rests right over the flame, holding steady radiant heat so the rice never scorches.',
        at: 0.17,
    },
    {
        id: 'chicken',
        num: '03',
        label: 'Chicken & Marinade',
        title: 'MARINATED CHICKEN.',
        desc: 'Tender boneless pieces rested overnight in spiced hung curd, ginger-garlic paste, Kashmiri chili, and fresh herbs.',
        at: 0.30,
    },
    {
        id: 'aromatics',
        num: '04',
        label: 'Onions & Tomatoes',
        title: 'BIRISTA & TOMATOES.',
        desc: 'Crisp golden caramelised onions, juicy diced red tomatoes, and fiery green chilies build the rich masala base.',
        at: 0.43,
    },
    {
        id: 'spices',
        num: '05',
        label: 'Whole Spices',
        title: 'WHOLE AROMATIC SPICES.',
        desc: 'Star anise, green cardamom, curled cinnamon bark, bay leaf, cloves, fresh mint, and crimson saffron threads rain in.',
        at: 0.56,
    },
    {
        id: 'rice',
        num: '06',
        label: 'Basmati Rice',
        title: 'SAFFRON BASMATI RICE.',
        desc: 'Fluffy aged long-grain basmati streaked with warm saffron settles gently inside the rim to seal the spice bed.',
        at: 0.69,
    },
    {
        id: 'lid',
        num: '07',
        label: 'Seal for Dum',
        title: 'CLOSE & SLOW STEAM.',
        desc: 'A heavy hammered copper and brass lid locks tight over the rim. Gentle flame traps every ounce of aroma inside.',
        at: 0.81,
    },
    {
        id: 'reveal',
        num: '08',
        label: 'Grand Reveal',
        title: 'UNSEAL THE AROMA.',
        desc: 'Lift the lid and hot saffron steam rolls right to your table — Hyderabadi Dum Biryani, cooked live to order.',
        at: 0.94,
    },
]

function stepIndexFromProgress(p) {
    if (p < 0.12) return 0
    if (p < 0.24) return 1
    if (p < 0.37) return 2
    if (p < 0.50) return 3
    if (p < 0.63) return 4
    if (p < 0.75) return 5
    if (p < 0.87) return 6
    return 7
}

export default function BiryaniScrollStory({
    currency = '₹',
    price = 369,
    onOrder,
}) {
    const trackRef = useRef(null)
    const [activeIdx, setActiveIdx] = useState(0)

    const { scrollYProgress } = useScroll({
        target: trackRef,
        offset: ['start start', 'end end'],
    })

    const smooth = useSpring(scrollYProgress, {
        stiffness: 115,
        damping: 26,
        mass: 0.32,
    })

    useMotionValueEvent(smooth, 'change', (v) => {
        const next = stepIndexFromProgress(v)
        setActiveIdx((prev) => (prev === next ? prev : next))
    })

    // Step 1: Gas stove enters + realistic blue flame lights
    const stoveOpacity = useTransform(smooth, [0, 0.055], [0, 1])
    const stoveY = useTransform(smooth, [0, 0.09], [110, 0])
    const flameOpacity = useTransform(smooth, [0.05, 0.11, 0.75, 0.83, 0.94], [0, 1, 0.95, 0.5, 0.38])
    const flameScale = useTransform(smooth, [0.05, 0.12, 0.75, 0.86], [0.25, 1.08, 1, 0.72])
    const ambientGlow = useTransform(smooth, [0.05, 0.18, 0.8, 0.93], [0.18, 0.45, 0.62, 0.95])

    // Step 2: Shared Handi group (back pot + falling ingredients + front occlusion lip!)
    const handiOpacity = useTransform(smooth, [0.11, 0.16, 0.885, 0.925], [0, 1, 1, 0])
    const handiY = useTransform(smooth, [0.11, 0.21, 0.228], [-210, 6, 0])
    const handiScale = useTransform(smooth, [0.11, 0.21], [0.9, 1])
    const dumShakeX = useTransform(smooth, [0.78, 0.80, 0.82, 0.84, 0.86, 0.88], [0, -2.5, 2.5, -2, 2, 0])

    // Step 3: Marinated chicken drops straight INTO the clay handi cavity, then tucks inside as aromatics arrive
    const chickenOpacity = useTransform(smooth, [0.23, 0.265, 0.365, 0.415], [0, 1, 0.95, 0])
    const chickenY = useTransform(smooth, [0.23, 0.345], ['-120%', '20%'])
    const chickenRotate = useTransform(smooth, [0.23, 0.35], [-10, 0])
    const chickenScale = useTransform(smooth, [0.23, 0.35], [0.92, 0.76])

    // Step 4: Fried onions & tomatoes cascade INTO the pot and clear cleanly before spices arrive
    const aromaticsOpacity = useTransform(smooth, [0.36, 0.395, 0.495, 0.54], [0, 1, 0.92, 0])
    const aromaticsY = useTransform(smooth, [0.36, 0.49], ['-130%', '22%'])
    const aromaticsRotate = useTransform(smooth, [0.36, 0.49], [9, -3])
    const aromaticsScale = useTransform(smooth, [0.36, 0.49], [0.92, 0.74])

    // Step 5: Real whole spices rain down in two crisp streams, then settle inside before rice pours
    const spicesOpacity = useTransform(smooth, [0.49, 0.525, 0.625, 0.665], [0, 1, 0.9, 0])
    const spicesY = useTransform(smooth, [0.49, 0.62], ['-130%', '28%'])
    const spicesRotate = useTransform(smooth, [0.49, 0.62], [-8, 5])
    const spicesScale = useTransform(smooth, [0.49, 0.62], [1.0, 0.72])

    const spicesB_Opacity = useTransform(smooth, [0.51, 0.545, 0.635, 0.67], [0, 0.92, 0.85, 0])
    const spicesB_Y = useTransform(smooth, [0.51, 0.635], ['-125%', '34%'])
    const spicesB_Rotate = useTransform(smooth, [0.51, 0.635], [16, -12])

    // Step 6: Saffron basmati rice pours cleanly INSIDE the clay rim (NO overhanging leftovers!)
    const riceOpacity = useTransform(smooth, [0.635, 0.67, 0.885, 0.92], [0, 1, 1, 0])
    const riceY = useTransform(smooth, [0.635, 0.735], ['-115%', '22%'])
    const riceScale = useTransform(smooth, [0.635, 0.735], [0.88, 1.0])

    // Step 7: Hammered copper & brass lid closes flush onto clay rim, Step 8 lifts high aside
    const lidOpacity = useTransform(smooth, [0.745, 0.775, 0.935, 0.99], [0, 1, 1, 0.15])
    const lidY = useTransform(smooth, [0.745, 0.81, 0.875, 0.965], ['-160%', '0%', '0%', '-125%'])
    const lidX = useTransform(smooth, [0.875, 0.965], ['0%', '34%'])
    const lidRotate = useTransform(smooth, [0.745, 0.81, 0.875, 0.965], [4, 0, 0, -16])

    // Escaping rim steam during dum (Step 7)
    const dumRimSteamOpacity = useTransform(smooth, [0.80, 0.835, 0.88, 0.91], [0, 0.85, 0.85, 0])

    // Step 8: Finished Hyderabadi Dum Biryani reveal + billowing hot steam
    const revealOpacity = useTransform(smooth, [0.875, 0.925], [0, 1])
    const revealScale = useTransform(smooth, [0.875, 0.945], [0.94, 1.06])
    const revealY = useTransform(smooth, [0.875, 0.95], [14, -6])
    const steamOpacity = useTransform(smooth, [0.88, 0.935], [0, 1])

    const progressWidth = useTransform(smooth, [0, 1], ['6%', '100%'])
    const scrollHintOpacity = useTransform(smooth, [0, 0.85, 0.94], [1, 0.85, 0])
    const activeStep = COOKING_STEPS[activeIdx]

    const jumpToStep = (targetProgress) => {
        const el = trackRef.current
        if (!el) return
        const top = el.getBoundingClientRect().top + window.scrollY
        const scrollable = Math.max(1, el.offsetHeight - window.innerHeight)
        window.scrollTo({
            top: top + scrollable * targetProgress,
            behavior: 'smooth',
        })
    }

    return (
        <section
            ref={trackRef}
            id="making-biryani"
            aria-label="How our Hyderabadi Dum Biryani is made"
            className="relative h-[540vh] w-full bg-[#140a05] text-white"
        >
            {/* Pinned Full-Viewport Stage */}
            <div className="sticky top-0 flex h-[100svh] w-full flex-col justify-between overflow-hidden px-5 sm:px-8 lg:px-12 pb-6 pt-22 sm:pt-24">
                {/* Ambient Live Kitchen Fire & Saffron Glow */}
                <motion.div
                    style={{ opacity: ambientGlow }}
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_54%_58%,rgba(235,102,18,0.42),rgba(130,36,8,0.18)_42%,transparent_72%)]"
                />
                {/* Dark Kitchen Countertop Horizon */}
                <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-x-0 bottom-0 h-[24vh] bg-gradient-to-b from-[#2b170d]/85 via-[#180c06] to-[#0d0603] border-t border-amber-200/10"
                />

                {/* Giant subtle background typography */}
                <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-x-0 top-[14%] flex justify-center select-none overflow-hidden"
                >
                    <p className="font-display text-[17vw] lg:text-[210px] leading-none uppercase tracking-tight text-amber-100/[0.045] whitespace-nowrap">
                        DUM BIRYANI
                    </p>
                </div>

                {/* Main 12-Col Layout */}
                <div className="relative z-10 mx-auto grid w-full max-w-[1600px] flex-1 grid-cols-1 items-center gap-4 lg:grid-cols-12 lg:gap-8">
                    {/* LEFT: Dynamic Step Story + Progress + Final CTA */}
                    <div className="lg:col-span-4 space-y-3 sm:space-y-4 text-center lg:text-left">
                        <div className="inline-flex items-center gap-2 text-[11px] font-extrabold uppercase tracking-[0.26em] text-amber-400">
                            <Flame className="h-3.5 w-3.5" />
                            <span>Step {activeStep.num} / 08 — {activeStep.label}</span>
                        </div>

                        <div className="min-h-[96px] sm:min-h-[126px] lg:min-h-[168px]">
                            <AnimatePresence mode="wait">
                                <motion.div
                                    key={activeStep.id}
                                    initial={{ opacity: 0, y: 14 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    exit={{ opacity: 0, y: -12 }}
                                    transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
                                >
                                    <h2 className="font-display text-3xl sm:text-5xl xl:text-6xl uppercase leading-[0.92] tracking-tight text-[#fff2d9]">
                                        {activeStep.title}
                                    </h2>
                                    <p className="mx-auto lg:mx-0 mt-2.5 max-w-sm text-xs sm:text-sm leading-relaxed text-amber-100/75">
                                        {activeStep.desc}
                                    </p>
                                </motion.div>
                            </AnimatePresence>
                        </div>

                        <div className="mx-auto lg:mx-0 h-1.5 w-full max-w-[260px] overflow-hidden rounded-full bg-white/10">
                            <motion.div
                                style={{ width: progressWidth }}
                                className="h-full rounded-full bg-gradient-to-r from-amber-400 via-orange-500 to-amber-300"
                            />
                        </div>

                        <AnimatePresence>
                            {activeIdx === 7 && onOrder && (
                                <motion.div
                                    initial={{ opacity: 0, y: 10 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    exit={{ opacity: 0, y: 6 }}
                                    className="pt-1 flex justify-center lg:justify-start"
                                >
                                    <button
                                        type="button"
                                        onClick={onOrder}
                                        className="btn-amber inline-flex items-center gap-2 rounded-full px-6 py-3 text-sm font-extrabold cursor-pointer"
                                    >
                                        Order Dum Biryani · {formatMoney(price, currency)}
                                        <ArrowRight className="h-4 w-4" />
                                    </button>
                                </motion.div>
                            )}
                        </AnimatePresence>
                    </div>

                    {/* CENTER: Pixel-Locked Layered Cooking Stage */}
                    <div className="lg:col-span-6 flex items-center justify-center">
                        <div className="relative h-[340px] w-[300px] sm:h-[470px] sm:w-[430px] lg:h-[540px] lg:w-[500px] select-none">
                            {/* Ground shadow under stove */}
                            <motion.div
                                style={{ opacity: stoveOpacity }}
                                className="pointer-events-none absolute bottom-[3%] left-1/2 -translate-x-1/2 h-10 w-[72%] rounded-full bg-black/75 blur-xl"
                            />

                            {/* STEP 1: Realistic Compact Gas Stove */}
                            <motion.img
                                src="/biryani-stove.png"
                                alt="Compact restaurant gas stove"
                                draggable={false}
                                style={{ opacity: stoveOpacity, y: stoveY }}
                                className="pointer-events-none absolute bottom-[3%] left-1/2 -translate-x-1/2 z-10 w-[76%] object-contain drop-shadow-[0_24px_30px_rgba(0,0,0,0.65)]"
                            />

                            {/* Live Animated Blue Gas Burner Flame */}
                            <motion.div
                                style={{ opacity: flameOpacity, scale: flameScale }}
                                aria-hidden="true"
                                className="pointer-events-none absolute bottom-[22%] left-1/2 -translate-x-1/2 z-[15] flex items-end justify-center w-[30%] h-[11%]"
                            >
                                <div className="animate-flame absolute inset-0 rounded-full bg-[radial-gradient(ellipse_at_50%_70%,rgba(220,248,255,0.95)_0%,rgba(56,189,248,0.88)_40%,rgba(37,99,235,0.52)_70%,transparent_90%)] blur-[3px]" />
                                <div className="animate-flame absolute bottom-0 h-[65%] w-[85%] rounded-full bg-[radial-gradient(ellipse_at_50%_80%,rgba(255,237,190,0.9)_0%,rgba(251,146,60,0.55)_52%,transparent_85%)] blur-[5px]" />
                            </motion.div>

                            {/* SHARED PIXEL-LOCKED HANDI SANDWICH (Back Pot -> Ingredients -> Front Rim Mask!) */}
                            <motion.div
                                style={{
                                    opacity: handiOpacity,
                                    y: handiY,
                                    x: dumShakeX,
                                    scale: handiScale,
                                }}
                                className="pointer-events-none absolute bottom-[15.5%] left-1/2 -translate-x-1/2 z-[20] w-[66%] aspect-[700/612]"
                            >
                                {/* Layer A: Full Empty Clay Handi (dark cavity behind ingredients) */}
                                <img
                                    src="/biryani-handi-empty.png"
                                    alt="Traditional empty clay biryani handi"
                                    draggable={false}
                                    className="h-full w-full object-contain drop-shadow-[0_24px_30px_rgba(0,0,0,0.68)]"
                                />

                                {/* Layer B: Falling Ingredients — physically go BEHIND the real front clay lip! */}
                                <div
                                    aria-hidden="true"
                                    className="pointer-events-none absolute inset-0 z-10 flex items-start justify-center"
                                >
                                    {/* Step 3: Marinated Chicken */}
                                    <motion.img
                                        src="/biryani-chicken.png"
                                        alt=""
                                        draggable={false}
                                        style={{
                                            opacity: chickenOpacity,
                                            y: chickenY,
                                            rotate: chickenRotate,
                                            scale: chickenScale,
                                        }}
                                        className="absolute top-[2%] w-[64%] object-contain drop-shadow-[0_12px_18px_rgba(0,0,0,0.55)]"
                                    />

                                    {/* Step 4: Fried Onions, Tomatoes & Green Chili */}
                                    <motion.img
                                        src="/biryani-aromatics.png"
                                        alt=""
                                        draggable={false}
                                        style={{
                                            opacity: aromaticsOpacity,
                                            y: aromaticsY,
                                            rotate: aromaticsRotate,
                                            scale: aromaticsScale,
                                        }}
                                        className="absolute top-[2%] w-[60%] object-contain drop-shadow-[0_12px_16px_rgba(0,0,0,0.5)]"
                                    />

                                    {/* Step 5A: Whole Spices Rain */}
                                    <motion.img
                                        src="/biryani-spices.png"
                                        alt=""
                                        draggable={false}
                                        style={{
                                            opacity: spicesOpacity,
                                            y: spicesY,
                                            rotate: spicesRotate,
                                            scale: spicesScale,
                                        }}
                                        className="absolute top-[0%] w-[60%] object-contain drop-shadow-[0_8px_12px_rgba(0,0,0,0.45)]"
                                    />

                                    {/* Step 5B: Staggered Secondary Spice Shower */}
                                    <motion.img
                                        src="/biryani-spices.png"
                                        alt=""
                                        draggable={false}
                                        style={{
                                            opacity: spicesB_Opacity,
                                            y: spicesB_Y,
                                            rotate: spicesB_Rotate,
                                        }}
                                        className="absolute top-[4%] left-[22%] w-[46%] object-contain drop-shadow-[0_8px_12px_rgba(0,0,0,0.4)]"
                                    />

                                    {/* Step 6: Fluffy Saffron Basmati Rice Mound nestled inside the clay rim */}
                                    <motion.img
                                        src="/biryani-rice.png"
                                        alt=""
                                        draggable={false}
                                        style={{
                                            opacity: riceOpacity,
                                            y: riceY,
                                            scale: riceScale,
                                        }}
                                        className="absolute top-[4%] w-[78%] object-contain drop-shadow-[0_8px_14px_rgba(0,0,0,0.4)]"
                                    />
                                </div>

                                {/* Layer C: Exact Sliced Front Rim & Belly Occlusion Mask — sits IN FRONT of ingredients! */}
                                <img
                                    src="/biryani-handi-front.png"
                                    alt=""
                                    draggable={false}
                                    aria-hidden="true"
                                    className="pointer-events-none absolute inset-0 z-20 h-full w-full object-contain"
                                />

                                {/* Subtle leaking rim steam during slow dum (Step 7) */}
                                <motion.div
                                    style={{ opacity: dumRimSteamOpacity }}
                                    aria-hidden="true"
                                    className="pointer-events-none absolute top-[18%] left-1/2 -translate-x-1/2 z-25 flex gap-16"
                                >
                                    <span className="h-14 w-10 rounded-full bg-white/35 blur-xl animate-steam-plume" />
                                    <span
                                        style={{ animationDelay: '0.9s' }}
                                        className="h-16 w-10 rounded-full bg-amber-100/30 blur-xl animate-steam-plume"
                                    />
                                </motion.div>
                            </motion.div>

                            {/* Step 7 & 8: Hammered Copper & Brass Lid — sibling frame so it stays crisp while lifting off the finished biryani! */}
                            <div
                                aria-hidden="true"
                                className="pointer-events-none absolute bottom-[15.5%] left-1/2 -translate-x-1/2 z-[38] w-[66%] aspect-[700/612]"
                            >
                                <motion.img
                                    src="/biryani-lid.png"
                                    alt="Hammered copper biryani handi lid"
                                    draggable={false}
                                    style={{
                                        opacity: lidOpacity,
                                        y: lidY,
                                        x: lidX,
                                        rotate: lidRotate,
                                    }}
                                    className="absolute -top-[21%] left-1/2 -translate-x-1/2 w-[98%] object-contain drop-shadow-[0_22px_26px_rgba(0,0,0,0.62)]"
                                />
                            </div>

                            {/* STEP 8: Finished Hyderabadi Dum Biryani Reveal */}
                            <motion.img
                                src="/hero-biryani.png"
                                alt="Steaming Hyderabadi Dum Biryani reveal"
                                draggable={false}
                                style={{
                                    opacity: revealOpacity,
                                    scale: revealScale,
                                    y: revealY,
                                }}
                                className="pointer-events-none absolute bottom-[12%] left-1/2 -translate-x-1/2 z-[30] w-[78%] object-contain drop-shadow-[0_32px_40px_rgba(255,130,30,0.28)]"
                            />

                            {/* STEP 8: Billowing Multi-Layer Hot Steam Plumes */}
                            <motion.div
                                style={{ opacity: steamOpacity }}
                                aria-hidden="true"
                                className="pointer-events-none absolute bottom-[45%] left-1/2 -translate-x-1/2 z-[34] flex items-end justify-center gap-4 w-[58%]"
                            >
                                <span className="h-24 w-16 rounded-full bg-white/40 blur-2xl animate-steam-plume" />
                                <span
                                    style={{ animationDelay: '0.6s' }}
                                    className="h-32 w-20 rounded-full bg-amber-50/45 blur-2xl animate-steam-plume"
                                />
                                <span
                                    style={{ animationDelay: '1.25s' }}
                                    className="h-28 w-16 rounded-full bg-white/38 blur-2xl animate-steam-plume"
                                />
                                <span
                                    style={{ animationDelay: '1.9s' }}
                                    className="h-36 w-20 rounded-full bg-white/32 blur-2xl animate-steam-plume"
                                />
                                <span
                                    style={{ animationDelay: '2.5s' }}
                                    className="h-28 w-18 rounded-full bg-amber-50/35 blur-2xl animate-steam-plume"
                                />
                            </motion.div>
                        </div>
                    </div>

                    {/* RIGHT: Interactive Clickable Step Rail (Desktop) */}
                    <div className="hidden lg:flex lg:col-span-2 flex-col items-end gap-2">
                        {COOKING_STEPS.map((s, idx) => {
                            const isActive = idx === activeIdx
                            const isDone = idx < activeIdx
                            return (
                                <button
                                    key={s.id}
                                    type="button"
                                    onClick={() => jumpToStep(s.at)}
                                    className="group flex items-center gap-3 py-1 cursor-pointer"
                                >
                                    <span
                                        className={`text-xs font-extrabold uppercase tracking-wider transition-colors ${
                                            isActive
                                                ? 'text-amber-300'
                                                : isDone
                                                  ? 'text-amber-100/65 group-hover:text-white'
                                                  : 'text-white/30 group-hover:text-white/65'
                                        }`}
                                    >
                                        {s.label}
                                    </span>
                                    <span
                                        className={`flex h-6 w-6 items-center justify-center rounded-full text-[10px] font-extrabold transition-all ${
                                            isActive
                                                ? 'bg-amber-400 text-[#1a120d] scale-115 shadow-lg shadow-amber-500/40'
                                                : isDone
                                                  ? 'bg-amber-500/25 text-amber-200 border border-amber-400/50'
                                                  : 'border border-white/20 text-white/40'
                                        }`}
                                    >
                                        {s.num}
                                    </span>
                                </button>
                            )
                        })}
                    </div>
                </div>

                {/* Bottom Compact Step Dots (Mobile) + Scroll Hint */}
                <div className="relative z-20 mx-auto flex w-full max-w-[1600px] flex-col items-center gap-2">
                    <div className="flex lg:hidden items-center gap-2">
                        {COOKING_STEPS.map((s, idx) => (
                            <button
                                key={s.id}
                                type="button"
                                onClick={() => jumpToStep(s.at)}
                                aria-label={`Go to step ${s.num}: ${s.label}`}
                                className={`h-2 rounded-full transition-all cursor-pointer ${
                                    idx === activeIdx
                                        ? 'w-7 bg-amber-400'
                                        : idx < activeIdx
                                          ? 'w-2 bg-amber-300/65'
                                          : 'w-2 bg-white/25'
                                }`}
                            />
                        ))}
                    </div>

                    <motion.div
                        style={{ opacity: scrollHintOpacity }}
                        className="inline-flex items-center gap-1.5 text-[11px] font-extrabold uppercase tracking-[0.22em] text-amber-200/70"
                    >
                        <span>Scroll to keep cooking</span>
                        <ChevronDown className="h-3.5 w-3.5 animate-bounce" />
                    </motion.div>
                </div>
            </div>
        </section>
    )
}
