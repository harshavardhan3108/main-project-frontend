import { useEffect, useMemo, useRef, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import {
    AnimatePresence,
    motion,
    useMotionValue,
    useScroll,
    useSpring,
    useTransform,
} from 'framer-motion'
import { QRCodeCanvas } from 'qrcode.react'
import {
    ArrowRight,
    ArrowUpRight,
    Check,
    ChevronLeft,
    ChevronRight,
    Minus,
    Plus,
    QrCode,
    UtensilsCrossed,
    X,
} from 'lucide-react'
import BlurReveal from '../../components/3d/BlurReveal'
import Tilt3DCard from '../../components/3d/Tilt3DCard'
import VegDot from '../../components/VegDot'
import { formatMoney, resolveImageUrl } from '../../constants'
import { useCart } from '../../context/CartContext'
import { api } from '../../services/api'

const HERO_THEMES = [
    {
        key: 'biryani',
        tab: 'Biryani',
        label: 'BIRYANI',
        word: 'BIRYANI',
        match: 'Hyderabadi Dum Biryani',
        subLabel: 'Clay-pot saffron basmati · slow-cooked with mint raita',
        bg: '#c84b0f',
        gradient:
            'radial-gradient(circle at 55% 46%, #ee7a16 0%, #c94c0f 52%, #922c07 100%)',
        pillAccent: '#f28b20',
        tagline: 'Slow-cooked saffron basmati, clay-pot sealed.',
        fallbackPrice: 369,
        cutoutImg: '/hero-biryani.png',
        fallbackImg:
            'https://images.unsplash.com/photo-1563379091339-03b21ab4a4f8?auto=format&fit=crop&w=1000&q=85',
        hasSteam: true,
        cutoutClass: 'scale-[1.08] sm:scale-[1.12]',
    },
    {
        key: 'starter',
        tab: 'Starter',
        label: 'STARTER',
        word: 'STARTER',
        match: 'Charred Paneer Tikka',
        subLabel: 'Tandoor-roasted cottage cheese · crisp peppers & mint',
        bg: '#b52710',
        gradient:
            'radial-gradient(circle at 55% 46%, #e74b24 0%, #b62810 54%, #791507 100%)',
        pillAccent: '#ef532c',
        tagline: 'Smoky tandoor spices, sizzling cast-iron plate.',
        fallbackPrice: 299,
        cutoutImg: '/hero-starter.png',
        fallbackImg:
            'https://images.unsplash.com/photo-1567188040759-fb8a883dc6d8?auto=format&fit=crop&w=1000&q=85',
        hasSteam: true,
        cutoutClass: 'scale-[1.06] sm:scale-[1.1]',
    },
    {
        key: 'drink',
        tab: 'Cold Drink',
        label: 'COLD DRINK',
        word: 'COOLER',
        match: 'Mango Passion Cooler',
        subLabel: 'Chilled Alphonso mango · passionfruit fizz & fresh mint',
        bg: '#5b980b',
        gradient:
            'radial-gradient(circle at 55% 46%, #8fd622 0%, #5b980b 55%, #376203 100%)',
        pillAccent: '#84cc16',
        tagline: 'Alphonso mango puree, sparkling soda & crushed ice.',
        fallbackPrice: 149,
        cutoutImg: '/hero-cooler.png',
        fallbackImg:
            'https://images.unsplash.com/photo-1546173159-315724a31696?auto=format&fit=crop&w=1000&q=85',
        hasSteam: false,
        cutoutClass: 'scale-[1.02] sm:scale-[1.06]',
    },
]

const FALLBACK_RULER_DISHES = [
    {
        id: 'fb-cooler',
        name: 'Mango Passion Cooler',
        description: 'Chilled Alphonso mango puree, passionfruit, sparkling soda & fresh mint.',
        price: 149,
        veg: true,
        bestSeller: false,
        imageUrl: '/hero-cooler.png',
        isCutout: true,
        categoryName: 'Drinks',
    },
    {
        id: 'fb-starter',
        name: 'Charred Paneer Tikka',
        description: 'Clay-oven roasted spiced cottage cheese with crisp peppers & mint chutney.',
        price: 299,
        veg: true,
        bestSeller: true,
        imageUrl: '/hero-starter.png',
        isCutout: true,
        categoryName: 'Starters',
    },
    {
        id: 'fb-biryani',
        name: 'Hyderabadi Dum Biryani',
        description: 'Slow-cooked saffron basmati sealed in a clay pot with mint raita.',
        price: 369,
        veg: false,
        bestSeller: true,
        imageUrl: '/hero-biryani.png',
        isCutout: true,
        categoryName: 'Mains',
    },
]

const FALLBACK_TRAY_ITEMS = [
    {
        id: 'fb-tray-starter',
        name: 'Charred Paneer Tikka',
        description: 'Clay-oven roasted spiced cottage cheese with crisp peppers.',
        price: 299,
        veg: true,
        imageUrl: '/hero-starter.png',
        categoryName: 'Starters',
    },
    {
        id: 'fb-tray-drink',
        name: 'Mango Passion Cooler',
        description: 'Chilled Alphonso mango, passionfruit fizz & fresh mint.',
        price: 149,
        veg: true,
        imageUrl: '/hero-cooler.png',
        categoryName: 'Drinks',
    },
    {
        id: 'fb-tray-biryani',
        name: 'Crispy Chilli Corn',
        description: 'Golden sweet corn tossed with garlic, spring onion & smoky chilli glaze.',
        price: 219,
        veg: true,
        imageUrl:
            'https://images.unsplash.com/photo-1551782450-a2132b4ba21d?auto=format&fit=crop&w=900&q=80',
        categoryName: 'Starters',
    },
]

const DIAL_STAGES = [
    {
        badge: '260°',
        title: 'WOOD-FIRE HEAT',
        desc: 'Our clay ovens and iron griddles run screaming hot for crisp charred edges and locked-in juice.',
        angle: 0,
    },
    {
        badge: '10s',
        title: 'QR TO KITCHEN',
        desc: 'The moment you tap Place Order on your phone, the ticket hits the kitchen board live.',
        angle: 60,
    },
    {
        badge: '90s',
        title: 'SMASH & SEAR',
        desc: 'Caramelised crusts, toasted spices, and fresh herbs finish right as the aroma peaks.',
        angle: 120,
    },
    {
        badge: '3 herbs',
        title: 'FINAL GARNISH',
        desc: 'Mint, coriander, and saffron butter go on seconds before plating — never wilted.',
        angle: 180,
    },
    {
        badge: 'Live',
        title: 'REAL-TIME STATUS',
        desc: 'Track your order round moving from NEW → PREPARING → READY → SERVED on your table screen.',
        angle: 240,
    },
    {
        badge: '15 min',
        title: 'AT YOUR TABLE',
        desc: 'Piping hot plates arrive fast. Add dessert or drinks anytime — everything combines into one bill.',
        angle: 300,
    },
]

const REVIEWS = [
    {
        name: 'Inês & Aarav',
        role: 'Table T4 · Regulars',
        order: '2× Dum Biryani · Paneer Tikka · ₹1,037',
        quoteBefore: 'THE CRUST CRACKS LIKE ',
        highlight: 'PURE MAGIC.',
        bg: '#f28713',
        img: 'https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?auto=format&fit=crop&w=900&q=80',
        avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=200&q=80',
    },
    {
        name: 'Rohan Kulkarni',
        role: 'Friday Crew · Indiranagar',
        order: 'Paneer Tikka · Mango Cooler · ₹448',
        quoteBefore: 'SCANNED IN TEN SECONDS, ',
        highlight: 'ZERO WAITING.',
        bg: '#d9381e',
        img: 'https://images.unsplash.com/photo-1555396273-367ea4eb4db5?auto=format&fit=crop&w=900&q=80',
        avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=200&q=80',
    },
    {
        name: 'Priya & Kabir',
        role: 'Family Dinner · Rooftop',
        order: 'Butter Chicken · Dum Biryani · ₹718',
        quoteBefore: 'ONE CLEAN BILL, ',
        highlight: 'HOTTEST FOOD EVER.',
        bg: '#7bc114',
        img: 'https://images.unsplash.com/photo-1414235077428-338989a2e8c0?auto=format&fit=crop&w=900&q=80',
        avatar: 'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?auto=format&fit=crop&w=200&q=80',
    },
]

export default function HomePage() {
    const navigate = useNavigate()
    const { count: cartCount, items: cartItems, addItem, switchScope } = useCart()

    useEffect(() => {
        switchScope('preview')
    }, [switchScope])

    const [restaurant, setRestaurant] = useState(() => {
        try {
            return JSON.parse(localStorage.getItem('scandine_public_menu_cache_v1') || 'null')?.restaurant || null
        } catch {
            return null
        }
    })
    const [categories, setCategories] = useState(() => {
        try {
            const c = JSON.parse(localStorage.getItem('scandine_public_menu_cache_v1') || 'null')?.categories
            return Array.isArray(c) ? c : []
        } catch {
            return []
        }
    })
    const [tables, setTables] = useState(() => {
        try {
            const t = JSON.parse(localStorage.getItem('scandine_public_menu_cache_v1') || 'null')?.tables
            return Array.isArray(t) ? t : []
        } catch {
            return []
        }
    })
    const [activeHeroIdx, setActiveHeroIdx] = useState(0)
    const [selectedRulerIdx, setSelectedRulerIdx] = useState(1)
    const [rulerQty, setRulerQty] = useState(1)
    const [addedToast, setAddedToast] = useState('')
    const [loupeCatIdx, setLoupeCatIdx] = useState(0)
    const [dialIdx, setDialIdx] = useState(2)
    const [reviewIdx, setReviewIdx] = useState(0)
    const [tablePickerOpen, setTablePickerOpen] = useState(false)
    const [newsletterEmail, setNewsletterEmail] = useState('')
    const [subscribed, setSubscribed] = useState(false)
    const [isScrolled, setIsScrolled] = useState(false)

    // Mouse-tracking 3D tilt for the hero food stage
    const heroStageRef = useRef(null)
    const mX = useMotionValue(0)
    const mY = useMotionValue(0)
    const heroRotateY = useSpring(useTransform(mX, [-0.5, 0.5], [-14, 14]), { stiffness: 150, damping: 18 })
    const heroRotateX = useSpring(useTransform(mY, [-0.5, 0.5], [10, -10]), { stiffness: 150, damping: 18 })
    const dishShiftX = useSpring(useTransform(mX, [-0.5, 0.5], [-18, 18]), { stiffness: 110, damping: 20 })
    const dishShiftY = useSpring(useTransform(mY, [-0.5, 0.5], [-14, 14]), { stiffness: 110, damping: 20 })

    // Track scroll so the top-left ScanDine logo keeps high contrast over cream/lime bands
    useEffect(() => {
        const onScroll = () => setIsScrolled(window.scrollY > Math.max(260, window.innerHeight * 0.72))
        onScroll()
        window.addEventListener('scroll', onScroll, { passive: true })
        return () => window.removeEventListener('scroll', onScroll)
    }, [])

    // Scroll-linked parallax refs
    const heroSectionRef = useRef(null)
    const sidesSectionRef = useRef(null)
    const visitSectionRef = useRef(null)
    const hungrySectionRef = useRef(null)

    const { scrollYProgress: heroScroll } = useScroll({ target: heroSectionRef, offset: ['start start', 'end start'] })
    const { scrollYProgress: sidesScroll } = useScroll({ target: sidesSectionRef, offset: ['start end', 'end start'] })
    const { scrollYProgress: visitScroll } = useScroll({ target: visitSectionRef, offset: ['start end', 'end start'] })
    const { scrollYProgress: hungryScroll } = useScroll({ target: hungrySectionRef, offset: ['start end', 'end start'] })

    const heroWordScale = useTransform(heroScroll, [0, 1], [1, 1.18])
    const heroFoodScrollY = useTransform(heroScroll, [0, 1], [0, 110])
    const sidesWordX = useTransform(sidesScroll, [0, 1], ['-8%', '8%'])
    const trayRotate = useTransform(sidesScroll, [0, 1], [-4, 2])
    const visitImgScale = useTransform(visitScroll, [0, 0.5, 1], [1.08, 1, 1.05])
    const hungryFoodY = useTransform(hungryScroll, [0, 1], [60, -40])
    const hungryWordScale = useTransform(hungryScroll, [0, 1], [0.92, 1.08])

    useEffect(() => {
        let cancelled = false
        let retryTimer = null

        const fetchPublicData = (attempt = 0) => {
            Promise.all([api.pub.getMenu(), api.pub.getTables()])
                .then(([menuRes, tablesRes]) => {
                    if (cancelled) return
                    const nextCategories = Array.isArray(menuRes.categories) ? menuRes.categories : []
                    const nextTables = Array.isArray(tablesRes) ? tablesRes : []
                    setRestaurant(menuRes.restaurant)
                    setCategories(nextCategories)
                    setTables(nextTables)
                    try {
                        localStorage.setItem(
                            'scandine_public_menu_cache_v1',
                            JSON.stringify({
                                restaurant: menuRes.restaurant,
                                categories: nextCategories,
                                tables: nextTables,
                                savedAt: Date.now(),
                            }),
                        )
                    } catch {
                        // ignore quota errors
                    }
                })
                .catch(() => {
                    // Render free tier can take a moment to wake up — retry once automatically.
                    if (!cancelled && attempt < 1) {
                        retryTimer = setTimeout(() => fetchPublicData(attempt + 1), 2500)
                    }
                })
        }

        fetchPublicData(0)
        return () => {
            cancelled = true
            if (retryTimer) clearTimeout(retryTimer)
        }
    }, [])

    const allDishes = useMemo(
        () =>
            categories.flatMap((c) =>
                (c.items || []).map((i) => ({
                    ...i,
                    imageUrl: resolveImageUrl(i.imageUrl),
                    categoryName: c.name,
                })),
            ),
        [categories],
    )

    const currency = restaurant?.currencySymbol || '₹'
    const firstTable = tables[0]
    const qrDemoUrl = firstTable
        ? `${window.location.origin}/table/${firstTable.qrToken}`
        : `${window.location.origin}/menu`

    // Map hero tabs to live DB dishes when available
    const heroSlides = useMemo(
        () =>
            HERO_THEMES.map((theme) => {
                const dbMatch = allDishes.find(
                    (d) => d.name.toLowerCase() === theme.match.toLowerCase(),
                )
                return {
                    ...theme,
                    dish: dbMatch || null,
                    title: dbMatch?.name || theme.match,
                    price: dbMatch?.price ?? theme.fallbackPrice,
                    imageUrl: dbMatch?.imageUrl || theme.fallbackImg,
                    description: dbMatch?.description || theme.tagline,
                }
            }),
        [allDishes],
    )
    const prevHeroIdx = (activeHeroIdx - 1 + heroSlides.length) % heroSlides.length
    const nextHeroIdx = (activeHeroIdx + 1) % heroSlides.length
    const prevHero = heroSlides[prevHeroIdx]
    const nextHero = heroSlides[nextHeroIdx]

    // 3 dishes for the height/price ruler section (ordered low -> tall), with instant fallback
    const rulerDishes = useMemo(() => {
        const sorted = [...allDishes].sort((a, b) => Number(a.price) - Number(b.price))
        const picks = sorted.filter((d) => d.bestSeller)
        const base =
            picks.length >= 3
                ? picks.slice(0, 3)
                : sorted.length >= 3
                  ? sorted.slice(0, 3)
                  : FALLBACK_RULER_DISHES
        const heights = ['9 CM', '11 CM', '13 CM']
        const scales = [0.84, 0.96, 1.08]
        return base.map((d, i) => ({
            ...d,
            heightLabel: heights[i] || '11 CM',
            imgScale: scales[i] || 1,
            tier: i === 0 ? 'CLASSIC' : i === 1 ? 'HOUSE FAVOURITE' : 'FEAST MODE',
        }))
    }, [allDishes])

    // 3 sides/drinks/starters for the lime-green deli tray paper section (never empty on cold start)
    const trayItems = useMemo(() => {
        const preferred = allDishes.filter((d) =>
            ['Starters', 'Drinks', 'Desserts'].includes(d.categoryName),
        )
        const source =
            preferred.length >= 3
                ? preferred
                : allDishes.length >= 3
                  ? allDishes
                  : FALLBACK_TRAY_ITEMS
        return source.slice(0, 3)
    }, [allDishes])

    const activeHero = heroSlides[activeHeroIdx]
    const activeRulerDish = rulerDishes[selectedRulerIdx] || rulerDishes[0]
    const activeDial = DIAL_STAGES[dialIdx]
    const activeReview = REVIEWS[reviewIdx]
    const lastCartItem = cartItems.length > 0 ? cartItems[cartItems.length - 1] : null

    const ACCENT_CYCLE = ['#ef7b13', '#d9381e', '#7bc114', '#b45309', '#be123c']
    const loupeCategories = useMemo(
        () =>
            categories
                .filter((c) => c.items && c.items.length > 0)
                .map((cat, idx) => {
                    const featured = cat.items.find((i) => i.bestSeller) || cat.items[0]
                    return {
                        id: cat.id,
                        name: cat.name,
                        accent: ACCENT_CYCLE[idx % ACCENT_CYCLE.length],
                        dish: {
                            ...featured,
                            imageUrl: resolveImageUrl(featured.imageUrl),
                        },
                    }
                }),
        [categories],
    )
    const activeLoupe = loupeCategories[loupeCatIdx] || loupeCategories[0]

    const flashToast = (text) => {
        setAddedToast(text)
        setTimeout(() => setAddedToast(''), 2200)
    }

    const handleQuickAdd = (dish, qty = 1) => {
        if (!dish || String(dish.id).startsWith('fb-')) {
            navigate('/menu')
            return
        }
        for (let i = 0; i < qty; i++) addItem(dish)
        flashToast(`Added ${qty}× ${dish.name}`)
    }

    const handleHeroMouseMove = (e) => {
        const el = heroStageRef.current
        if (!el) return
        const r = el.getBoundingClientRect()
        mX.set((e.clientX - r.left) / r.width - 0.5)
        mY.set((e.clientY - r.top) / r.height - 0.5)
    }

    const handleHeroMouseLeave = () => {
        mX.set(0)
        mY.set(0)
    }

    return (
        <div className="min-h-dvh overflow-x-hidden bg-[#fbf5ea] text-[#1a120d]">
            {/* Floating Added Toast */}
            <AnimatePresence>
                {addedToast && (
                    <motion.div
                        initial={{ y: -40, opacity: 0, scale: 0.9 }}
                        animate={{ y: 0, opacity: 1, scale: 1 }}
                        exit={{ y: -40, opacity: 0, scale: 0.9 }}
                        className="fixed left-1/2 top-24 z-[60] -translate-x-1/2 inline-flex items-center gap-2 rounded-full bg-[#1a120d] px-5 py-2.5 text-xs font-bold text-white shadow-2xl border border-amber-400/40"
                    >
                        <Check className="h-4 w-4 text-emerald-400" />
                        {addedToast}
                    </motion.div>
                )}
            </AnimatePresence>

            {/* =============== FIXED FLOATING HEADER =============== */}
            <header className="fixed left-0 right-0 top-0 z-50 px-5 sm:px-8 lg:px-12 pt-4">
                <div className="mx-auto flex w-full max-w-[1680px] items-center justify-between gap-3">
                    {/* Left Brand Logo — switches to a sleek espresso glass pill once scrolled */}
                    <Link
                        to="/"
                        className={`group flex items-center gap-2.5 transition-all duration-300 ${
                            isScrolled
                                ? 'rounded-full bg-[#1a120d]/92 pl-2 pr-4 py-1.5 shadow-xl backdrop-blur-md border border-white/10'
                                : 'py-1'
                        }`}
                    >
                        <span
                            className={`flex h-9 w-9 items-center justify-center rounded-full transition-transform group-hover:-rotate-6 ${
                                isScrolled
                                    ? 'bg-amber-400 text-[#1a120d]'
                                    : 'bg-white/15 text-amber-300 ring-1 ring-white/25 backdrop-blur-xs'
                            }`}
                        >
                            <UtensilsCrossed className="h-4.5 w-4.5" />
                        </span>
                        <div className="leading-none">
                            <span className="block font-brand italic text-xl sm:text-2xl font-extrabold text-white tracking-tight [text-shadow:0_2px_10px_rgba(0,0,0,0.28)]">
                                {restaurant?.restaurantName || 'ScanDine'}
                            </span>
                            <span className="block text-[8.5px] font-extrabold uppercase tracking-[0.24em] text-amber-100/90">
                                Scan • Fire • Serve
                            </span>
                        </div>
                    </Link>

                    {/* Center Floating Dark Pill Bar with Sliding Theme Switcher */}
                    <nav className="hidden lg:flex items-center gap-1 rounded-full bg-[#1a120d]/95 p-1.5 text-xs font-bold text-white shadow-2xl backdrop-blur-md border border-white/10">
                        {heroSlides.map((slide, idx) => (
                            <button
                                key={slide.key}
                                type="button"
                                onClick={() => setActiveHeroIdx(idx)}
                                className={`relative rounded-full px-4 py-2 transition-colors cursor-pointer ${
                                    activeHeroIdx === idx ? 'text-[#1a120d]' : 'text-stone-300 hover:text-white'
                                }`}
                            >
                                {activeHeroIdx === idx && (
                                    <motion.span
                                        layoutId="heroTabPill"
                                        transition={{ type: 'spring', stiffness: 420, damping: 30 }}
                                        style={{ backgroundColor: slide.pillAccent }}
                                        className="absolute inset-0 rounded-full"
                                    />
                                )}
                                <span className="relative z-10">{slide.tab}</span>
                            </button>
                        ))}
                        <span className="mx-1.5 h-4 w-px bg-white/15" />
                        <a href="#menu" className="rounded-full px-3.5 py-2 text-stone-300 hover:text-white">
                            Menu
                        </a>
                        <a href="#visit" className="rounded-full px-3.5 py-2 text-stone-300 hover:text-white">
                            Find us
                        </a>
                        <Link to="/login" className="rounded-full px-3.5 py-2 text-amber-300 hover:text-amber-200">
                            Staff
                        </Link>
                    </nav>

                    {/* Right Floating Bag Pill with Dish Thumbnail */}
                    <Link
                        to="/menu"
                        className="group inline-flex items-center gap-2 rounded-full bg-white pl-1.5 pr-4 py-1.5 text-[#1a120d] shadow-xl hover:-translate-y-0.5 transition-all font-extrabold text-xs border border-stone-200/80"
                    >
                        <img
                            src={lastCartItem?.imageUrl || activeHero.fallbackImg}
                            alt={lastCartItem?.name || 'Your plate'}
                            className="h-7 w-7 rounded-full object-cover border border-amber-300 shadow-xs"
                        />
                        <span>
                            Your plate <span className="text-stone-400 mx-0.5">•</span> {cartCount}
                        </span>
                    </Link>
                </div>
            </header>

            {/* =============== BAND 1: FULL-BLEED TRANSPARENT CUTOUT HERO =============== */}
            <section
                ref={heroSectionRef}
                onMouseMove={handleHeroMouseMove}
                onMouseLeave={handleHeroMouseLeave}
                style={{ backgroundColor: activeHero.bg }}
                className="relative flex min-h-[96svh] w-full flex-col justify-between overflow-hidden px-5 sm:px-8 lg:px-12 pb-8 pt-20 sm:pt-22 text-white"
            >
                {/* Smooth crossfading spiced radial gradients */}
                {heroSlides.map((slide, idx) => (
                    <motion.div
                        key={`bg-${slide.key}`}
                        aria-hidden="true"
                        animate={{ opacity: idx === activeHeroIdx ? 1 : 0 }}
                        transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
                        style={{ background: slide.gradient }}
                        className="pointer-events-none absolute inset-0"
                    />
                ))}
                {/* Subtle studio floor vignette */}
                <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_55%_55%,rgba(255,220,170,0.16),transparent_58%)]" />
                <div className="pointer-events-none absolute inset-x-0 bottom-0 h-44 bg-gradient-to-t from-black/28 to-transparent" />

                {/* Center Stage: Left Strayfoot Typography | Floating Cutout Dish | Peeking Next Cutout */}
                <div
                    ref={heroStageRef}
                    style={{ perspective: '1300px' }}
                    className="relative mx-auto flex w-full max-w-[1680px] flex-1 items-center justify-center my-1"
                >
                    {/* Strayfoot Left Vertical Hollow-Outline Category Switcher */}
                    <div className="hidden lg:flex flex-col items-start gap-1.5 absolute left-0 top-1/2 -translate-y-1/2 z-30">
                        <p className="mb-1.5 text-[11px] font-extrabold uppercase tracking-[0.26em] text-amber-100/85">
                            Signature Selection
                        </p>
                        {heroSlides.map((slide, idx) => {
                            const isActive = idx === activeHeroIdx
                            return (
                                <button
                                    key={slide.key}
                                    type="button"
                                    onClick={() => setActiveHeroIdx(idx)}
                                    className="text-left cursor-pointer group"
                                >
                                    <span
                                        className={`block font-display uppercase leading-[0.9] tracking-tight transition-all ${
                                            isActive
                                                ? 'text-6xl xl:text-[84px] text-white [text-shadow:0_8px_24px_rgba(0,0,0,0.22)]'
                                                : 'text-5xl xl:text-[54px] text-stroke-white group-hover:scale-[1.03]'
                                        }`}
                                    >
                                        {slide.label}
                                    </span>
                                    {isActive && (
                                        <motion.p
                                            initial={{ opacity: 0, y: 6 }}
                                            animate={{ opacity: 1, y: 0 }}
                                            className="mt-2 mb-3 max-w-[270px] text-sm font-medium leading-snug text-amber-50/90"
                                        >
                                            {slide.subLabel}
                                        </motion.p>
                                    )}
                                </button>
                            )
                        })}
                    </div>

                    {/* Peeking Previous Cutout (Left Edge — Subtle) */}
                    <motion.button
                        type="button"
                        key={`prev-${prevHero.key}`}
                        onClick={() => setActiveHeroIdx(prevHeroIdx)}
                        initial={{ opacity: 0, x: -50 }}
                        animate={{ opacity: 0.22, x: 0 }}
                        whileHover={{ opacity: 0.65, scale: 1.05 }}
                        transition={{ duration: 0.55 }}
                        aria-label={`Shift to ${prevHero.tab}`}
                        className="hidden xl:block absolute left-[17%] top-1/2 -translate-y-1/2 z-[4] w-44 h-44 cursor-pointer blur-[3px]"
                    >
                        <img
                            src={prevHero.cutoutImg}
                            alt={prevHero.tab}
                            className="h-full w-full object-contain drop-shadow-[0_24px_26px_rgba(0,0,0,0.4)]"
                        />
                    </motion.button>

                    {/* Peeking Next Transparent Cutout (Right Edge — Clickable to Shift!) */}
                    <motion.button
                        type="button"
                        key={`next-${nextHero.key}`}
                        onClick={() => setActiveHeroIdx(nextHeroIdx)}
                        initial={{ opacity: 0, x: 60, scale: 0.92 }}
                        animate={{ opacity: 0.92, x: 0, scale: 1 }}
                        whileHover={{ opacity: 1, scale: 1.06, x: -16 }}
                        transition={{ type: 'spring', stiffness: 170, damping: 20 }}
                        aria-label={`Shift to ${nextHero.tab}`}
                        className="hidden md:block absolute -right-24 lg:-right-28 xl:-right-20 top-1/2 -translate-y-1/2 z-20 w-[260px] h-[260px] lg:w-[340px] lg:h-[340px] xl:w-[390px] xl:h-[390px] cursor-pointer"
                    >
                        <img
                            src={nextHero.cutoutImg}
                            alt={nextHero.tab}
                            className="h-full w-full object-contain drop-shadow-[0_32px_36px_rgba(0,0,0,0.5)]"
                        />
                    </motion.button>

                    {/* Giant Soft Condensed Watermark Behind the Real Floating Cutout */}
                    <motion.div
                        style={{ scale: heroWordScale }}
                        className="pointer-events-none absolute inset-x-0 top-[4%] sm:top-[6%] flex items-start justify-center overflow-hidden select-none lg:pl-24 xl:pl-20"
                    >
                        <AnimatePresence mode="wait">
                            <motion.h1
                                key={activeHero.word}
                                initial={{ y: 40, opacity: 0, scale: 0.94 }}
                                animate={{ y: 0, opacity: 0.28, scale: 1 }}
                                exit={{ y: -40, opacity: 0, scale: 1.05 }}
                                transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
                                className="font-display text-[22vw] sm:text-[17vw] lg:text-[215px] xl:text-[260px] leading-[0.82] tracking-tight text-[#fff1d6] uppercase whitespace-nowrap"
                            >
                                {activeHero.word}
                            </motion.h1>
                        </AnimatePresence>
                    </motion.div>

                    {/* Main Floating Background-Free Dish Cutout with Spices & Real Steam */}
                    <motion.div
                        style={{
                            y: heroFoodScrollY,
                            x: dishShiftX,
                            rotateX: heroRotateX,
                            rotateY: heroRotateY,
                            transformStyle: 'preserve-3d',
                        }}
                        className="relative z-10 mt-6 sm:mt-8 lg:ml-24 xl:ml-16 w-[310px] h-[310px] sm:w-[430px] sm:h-[430px] lg:w-[490px] lg:h-[490px] xl:w-[560px] xl:h-[560px]"
                    >
                        {/* Warm Ambient Ground Shadow directly beneath the floating vessel */}
                        <div className="pointer-events-none absolute bottom-6 left-1/2 -translate-x-1/2 h-14 w-[58%] rounded-full bg-black/38 blur-2xl" />

                        {/* Soft organic steam wisps for hot dishes */}
                        {activeHero.hasSteam && (
                            <div className="pointer-events-none absolute left-1/2 top-[6%] -translate-x-1/2 flex gap-7 z-20">
                                <span className="h-24 w-7 rounded-full bg-white/30 blur-xl animate-steam" />
                                <span
                                    style={{ animationDelay: '1.1s' }}
                                    className="h-28 w-8 rounded-full bg-white/25 blur-xl animate-steam"
                                />
                                <span
                                    style={{ animationDelay: '2.1s' }}
                                    className="h-20 w-6 rounded-full bg-white/25 blur-xl animate-steam"
                                />
                            </div>
                        )}

                        <AnimatePresence mode="wait">
                            <motion.div
                                key={activeHero.key}
                                style={{ y: dishShiftY }}
                                initial={{ scale: 0.78, rotate: -10, x: 80, opacity: 0 }}
                                animate={{ scale: 1, rotate: 0, x: 0, opacity: 1 }}
                                exit={{ scale: 0.8, rotate: 8, x: -80, opacity: 0 }}
                                transition={{ type: 'spring', stiffness: 190, damping: 20 }}
                                className="relative h-full w-full animate-float-slow select-none"
                            >
                                <img
                                    src={activeHero.cutoutImg}
                                    alt={activeHero.title}
                                    draggable={false}
                                    className={`h-full w-full object-contain drop-shadow-[0_38px_42px_rgba(24,8,0,0.52)] ${activeHero.cutoutClass}`}
                                />
                            </motion.div>
                        </AnimatePresence>
                    </motion.div>

                    {/* Mobile dish switcher pills */}
                    <div className="flex lg:hidden items-center gap-2 absolute top-0 left-1/2 -translate-x-1/2 z-30">
                        {heroSlides.map((slide, idx) => (
                            <button
                                key={slide.key}
                                type="button"
                                onClick={() => setActiveHeroIdx(idx)}
                                className={`rounded-full px-3.5 py-1.5 text-[11px] font-extrabold uppercase tracking-wider transition-all cursor-pointer ${
                                    idx === activeHeroIdx
                                        ? 'bg-[#1a120d] text-amber-300 shadow-lg'
                                        : 'bg-white/20 text-white backdrop-blur-xs'
                                }`}
                            >
                                {slide.tab}
                            </button>
                        ))}
                    </div>
                </div>

                {/* Hero Bottom Row: Kraft Hang-Tag | < -- Perforated Ticket CTA -- > | 01 — 03 Progress Bar */}
                <div className="relative z-20 mx-auto flex w-full max-w-[1680px] flex-col items-center justify-between gap-5 md:flex-row md:items-end">
                    {/* Bottom-Left Tilted Kraft Paper Hang-Tag with String */}
                    <AnimatePresence mode="wait">
                        <motion.div
                            key={activeHero.key}
                            initial={{ opacity: 0, rotate: -9, y: 18 }}
                            animate={{ opacity: 1, rotate: -4, y: 0 }}
                            exit={{ opacity: 0, rotate: 4, y: 12 }}
                            transition={{ duration: 0.4 }}
                            className="relative hidden md:block w-72 rounded-xl bg-[#efe1c8] px-5 py-3.5 text-[#1a120d] shadow-[0_20px_38px_rgba(0,0,0,0.35)] border border-[#d6c2a0]"
                        >
                            {/* String curving toward left edge */}
                            <svg
                                aria-hidden="true"
                                viewBox="0 0 90 40"
                                className="pointer-events-none absolute -left-[74px] top-1 w-20 h-10 overflow-visible"
                            >
                                <path
                                    d="M 80 22 Q 42 4 0 28"
                                    fill="none"
                                    stroke="#e9d7b7"
                                    strokeWidth="2.5"
                                    strokeLinecap="round"
                                />
                            </svg>
                            <span className="absolute left-2.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 rounded-full border-2 border-[#a88a5b] bg-[#9c3e0d]" />
                            <div className="pl-4">
                                <div className="flex items-baseline justify-between gap-2">
                                    <span className="font-display text-lg uppercase tracking-tight leading-none">
                                        {activeHero.title} — {formatMoney(activeHero.price, currency)}
                                    </span>
                                </div>
                                <p className="mt-1 line-clamp-1 text-[11px] font-medium text-stone-600">
                                    {activeHero.description}
                                </p>
                            </div>
                        </motion.div>
                    </AnimatePresence>

                    {/* Center: Strayfoot-Style < Arrow — Dashed Connector — Perforated Ticket CTA — Dashed Connector — Arrow > */}
                    <div className="flex items-center justify-center gap-0 md:mr-auto md:ml-auto">
                        <button
                            type="button"
                            onClick={() => setActiveHeroIdx(prevHeroIdx)}
                            aria-label={`Previous item (${prevHero.tab})`}
                            className="flex h-12 w-12 items-center justify-center rounded-full bg-[#1a120d] text-white shadow-xl hover:scale-110 transition-transform cursor-pointer border border-white/10"
                        >
                            <ChevronLeft className="h-5 w-5" />
                        </button>

                        <span className="hidden sm:block w-10 border-t-2 border-dashed border-amber-100/55" />

                        <button
                            type="button"
                            onClick={() => handleQuickAdd(activeHero.dish)}
                            className="hero-ticket-btn group inline-flex items-center bg-[#18110c] text-white hover:-translate-y-1 transition-transform cursor-pointer"
                        >
                            <span className="inline-flex items-center gap-2.5 pl-6 pr-5 py-3.5 text-sm font-extrabold tracking-wide">
                                Order {activeHero.tab}
                                <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                            </span>
                            <span className="border-l border-dashed border-white/25 pl-4 pr-6 py-3.5 text-sm font-extrabold text-amber-200">
                                {formatMoney(activeHero.price, currency)}
                            </span>
                        </button>

                        <span className="hidden sm:block w-10 border-t-2 border-dashed border-amber-100/55" />

                        <button
                            type="button"
                            onClick={() => setActiveHeroIdx(nextHeroIdx)}
                            aria-label={`Next item (${nextHero.tab})`}
                            className="flex h-12 w-12 items-center justify-center rounded-full bg-[#1a120d] text-white shadow-xl hover:scale-110 transition-transform cursor-pointer border border-white/10"
                        >
                            <ChevronRight className="h-5 w-5" />
                        </button>
                    </div>

                    {/* Right: Minimal 01 — 03 Counter + Thin Animated Progress Bar (No thumbnails!) */}
                    <div className="hidden md:flex w-72 flex-col items-end gap-2">
                        <div className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-[0.2em] text-amber-100/90">
                            <span>{String(activeHeroIdx + 1).padStart(2, '0')}</span>
                            <span className="h-px w-5 bg-amber-100/50" />
                            <span className="text-white/65">{String(heroSlides.length).padStart(2, '0')}</span>
                        </div>
                        <div className="h-1 w-40 overflow-hidden rounded-full bg-white/25">
                            <motion.div
                                animate={{ width: `${((activeHeroIdx + 1) / heroSlides.length) * 100}%` }}
                                transition={{ type: 'spring', stiffness: 220, damping: 24 }}
                                className="h-full rounded-full bg-amber-300"
                            />
                        </div>
                    </div>
                </div>
            </section>

            {/* =============== BAND 2: WARM CREAM MENU HEIGHT RULER + ORDER TICKET =============== */}
            <section id="menu" className="relative bg-[#fbf5ea] px-5 sm:px-8 lg:px-12 py-20 sm:py-28 scroll-mt-10">
                <div className="mx-auto w-full max-w-[1600px]">
                    <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
                        <div>
                            <p className="text-xs font-extrabold uppercase tracking-[0.22em] text-orange-600">
                                The Menu
                            </p>
                            <h2 className="mt-2 font-display text-5xl uppercase leading-[0.95] text-[#1a120d] sm:text-6xl">
                                Three Icons,
                                <br />
                                Crafted To Order.
                            </h2>
                        </div>
                        <p className="max-w-sm text-sm leading-relaxed text-stone-600">
                            Fresh whole spices, live-fire heat, and bold plates straight to your table. Pick any dish below to clip it onto your order ticket.
                        </p>
                    </div>

                    {/* Visual Height Ruler Grid */}
                    <div className="relative mt-14 pt-6">
                        <div className="hidden md:block pointer-events-none absolute left-0 right-0 top-6 bottom-14">
                            {['13 CM', '11 CM', '9 CM'].map((label, i) => (
                                <div
                                    key={label}
                                    style={{ top: `${i * 30}%` }}
                                    className="relative w-full border-t border-dashed border-stone-300"
                                >
                                    <span className="absolute -top-3 left-0 bg-[#fbf5ea] pr-2 text-[10px] font-bold tracking-widest text-stone-400">
                                        {label}
                                    </span>
                                </div>
                            ))}
                        </div>

                        <div className="relative z-10 grid grid-cols-1 gap-8 md:grid-cols-3 md:items-end">
                            {rulerDishes.map((dish, idx) => {
                                const isActive = idx === selectedRulerIdx
                                return (
                                    <motion.button
                                        key={dish.id}
                                        type="button"
                                        onClick={() => {
                                            setSelectedRulerIdx(idx)
                                            setRulerQty(1)
                                        }}
                                        whileHover={{ y: -8 }}
                                        className="flex flex-col items-center text-center cursor-pointer group"
                                    >
                                        <div className="relative flex h-64 w-full items-end justify-center">
                                            {isActive && (
                                                <motion.div
                                                    layoutId="rulerGlow"
                                                    className="pointer-events-none absolute bottom-4 h-48 w-48 rounded-full bg-amber-400/35 blur-2xl"
                                                />
                                            )}
                                            <motion.div
                                                animate={{
                                                    scale: isActive ? dish.imgScale * 1.05 : dish.imgScale * 0.92,
                                                    y: isActive ? -10 : 0,
                                                    opacity: isActive ? 1 : 0.78,
                                                }}
                                                transition={{ type: 'spring', stiffness: 260, damping: 22 }}
                                                className={
                                                    dish.isCutout
                                                        ? 'relative z-10 h-56 w-56'
                                                        : 'relative z-10 h-52 w-52 overflow-hidden rounded-full border-4 border-white bg-[#f3ead9] shadow-[0_24px_45px_-14px_rgba(26,18,13,0.38)]'
                                                }
                                            >
                                                <img
                                                    src={dish.imageUrl}
                                                    alt={dish.name}
                                                    className={
                                                        dish.isCutout
                                                            ? 'h-full w-full object-contain drop-shadow-[0_22px_22px_rgba(26,18,13,0.32)]'
                                                            : 'h-full w-full object-cover'
                                                    }
                                                />
                                            </motion.div>
                                        </div>

                                        <div className="relative mt-4 w-full border-t-[3px] border-stone-200 pt-3">
                                            {isActive && (
                                                <motion.div
                                                    layoutId="rulerHighlight"
                                                    className="absolute -top-[3px] left-0 right-0 h-[3px] bg-orange-600"
                                                />
                                            )}
                                            <div className="flex items-baseline justify-between gap-2 px-1">
                                                <span
                                                    className={`font-display text-xl uppercase tracking-tight transition-colors ${
                                                        isActive ? 'text-[#1a120d]' : 'text-stone-400'
                                                    }`}
                                                >
                                                    {dish.name}
                                                </span>
                                                <span
                                                    className={`text-base font-extrabold ${
                                                        isActive ? 'text-[#1a120d]' : 'text-stone-400'
                                                    }`}
                                                >
                                                    {formatMoney(dish.price, currency)}
                                                </span>
                                            </div>
                                            <p className="mt-0.5 text-left px-1 text-xs text-stone-500">
                                                {dish.tier}
                                            </p>
                                        </div>
                                    </motion.button>
                                )
                            })}
                        </div>
                    </div>

                    {/* Tilted Pinned Order Ticket Card */}
                    {activeRulerDish && (
                        <motion.div
                            key={activeRulerDish.id}
                            initial={{ opacity: 0, y: 24, rotate: -2 }}
                            animate={{ opacity: 1, y: 0, rotate: -1 }}
                            transition={{ type: 'spring', stiffness: 260, damping: 24 }}
                            className="relative mx-auto mt-14 max-w-5xl rounded-2xl bg-white p-6 sm:p-10 shadow-[0_26px_60px_-20px_rgba(26,18,13,0.22)] border border-stone-200/80"
                        >
                            {/* Clip tab at top */}
                            <span className="absolute -top-2.5 left-1/2 h-4 w-16 -translate-x-1/2 rounded-sm bg-stone-400 shadow-sm" />

                            <div className="flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
                                <div className="flex items-center gap-4 max-w-md">
                                    {activeRulerDish.imageUrl && (
                                        <div className="h-20 w-20 shrink-0 overflow-hidden rounded-2xl border-2 border-amber-200 bg-stone-100 shadow-md">
                                            <img
                                                src={activeRulerDish.imageUrl}
                                                alt={activeRulerDish.name}
                                                className="h-full w-full object-cover"
                                            />
                                        </div>
                                    )}
                                    <div className="space-y-1.5 min-w-0">
                                        <p className="text-[11px] font-extrabold uppercase tracking-[0.2em] text-stone-400">
                                            Order Ticket
                                        </p>
                                        <div className="flex items-center gap-2.5">
                                            <VegDot veg={activeRulerDish.veg} size="md" />
                                            <h3 className="font-display text-2xl sm:text-3xl uppercase text-[#1a120d] leading-tight">
                                                {activeRulerDish.name}
                                            </h3>
                                        </div>
                                        <p className="text-xs sm:text-sm text-stone-500 line-clamp-2">
                                            {activeRulerDish.description}
                                        </p>
                                    </div>
                                </div>

                                <div className="flex flex-col items-start md:items-end gap-3 border-t md:border-t-0 md:border-l border-dashed border-stone-200 pt-4 md:pt-0 md:pl-8">
                                    <div className="flex items-center gap-4">
                                        <span className="font-display text-3xl text-[#1a120d]">
                                            {formatMoney(Number(activeRulerDish.price) * rulerQty, currency)}
                                        </span>
                                        <div className="inline-flex items-center gap-2 rounded-full border border-stone-200 px-2 py-1">
                                            <button
                                                type="button"
                                                onClick={() => setRulerQty((q) => Math.max(1, q - 1))}
                                                className="flex h-7 w-7 items-center justify-center rounded-full hover:bg-stone-100 cursor-pointer"
                                            >
                                                <Minus className="h-3.5 w-3.5" />
                                            </button>
                                            <span className="min-w-5 text-center text-sm font-extrabold">
                                                {rulerQty}
                                            </span>
                                            <button
                                                type="button"
                                                onClick={() => setRulerQty((q) => q + 1)}
                                                className="flex h-7 w-7 items-center justify-center rounded-full hover:bg-stone-100 cursor-pointer"
                                            >
                                                <Plus className="h-3.5 w-3.5" />
                                            </button>
                                        </div>
                                    </div>

                                    <button
                                        type="button"
                                        onClick={() => handleQuickAdd(activeRulerDish, rulerQty)}
                                        className="inline-flex items-center gap-2 rounded-full bg-[#1a120d] px-6 py-3 text-sm font-bold text-white hover:bg-orange-600 transition-colors cursor-pointer"
                                    >
                                        Add to order
                                        <span className="flex h-5 w-5 items-center justify-center rounded-full bg-amber-400 text-[#1a120d]">
                                            <ArrowRight className="h-3 w-3" />
                                        </span>
                                    </button>
                                </div>
                            </div>
                        </motion.div>
                    )}

                    <div className="mt-10 text-center">
                        <Link
                            to="/menu"
                            className="inline-flex items-center gap-2 text-sm font-extrabold text-orange-600 hover:underline"
                        >
                            Explore all {allDishes.length || 12} dishes on the full menu →
                        </Link>
                    </div>
                </div>
            </section>

            {/* =============== BAND 3: LIME-GREEN DELI TRAY PAPER ("ON THE SIDE") =============== */}
            <section ref={sidesSectionRef} className="relative overflow-hidden bg-[#88cc19] px-5 sm:px-8 lg:px-12 py-24 sm:py-28">
                {/* Horizontal Scroll-Parallax Giant Watermark */}
                <motion.p
                    style={{ x: sidesWordX }}
                    aria-hidden="true"
                    className="pointer-events-none absolute left-0 right-0 top-1/2 -translate-y-1/2 text-center font-display text-[26vw] leading-none text-white/35 select-none uppercase whitespace-nowrap"
                >
                    SIDES
                </motion.p>

                <div className="relative z-10 mx-auto w-full max-w-[1600px]">
                    <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end mb-14">
                        <div>
                            <p className="text-xs font-extrabold uppercase tracking-[0.22em] text-[#1a120d]/70">
                                On The Side
                            </p>
                            <h2 className="mt-2 font-display text-5xl uppercase leading-[0.95] text-[#1a120d] sm:text-6xl">
                                Sides That Earn
                                <br />
                                The Tray.
                            </h2>
                        </div>
                        <p className="max-w-xs text-sm font-medium text-[#1a120d]/80">
                            Starters, chilled coolers, and warm desserts built to share across the table.
                        </p>
                    </div>

                    {/* Tilted Checkered Deli Tray Paper Sheet */}
                    <motion.div
                        style={{ rotate: trayRotate }}
                        className="deli-paper mx-auto w-full max-w-[1440px] rounded-3xl p-8 sm:p-14 shadow-[0_32px_65px_-20px_rgba(0,0,0,0.35)] border border-stone-200"
                    >
                        <div className="grid grid-cols-1 gap-8 md:grid-cols-3">
                            {trayItems.map((item, idx) => (
                                <Tilt3DCard key={item.id} maxTilt={11}>
                                    <motion.div
                                        initial={{ opacity: 0.92, y: 18, rotate: idx % 2 === 0 ? -2 : 2 }}
                                        whileInView={{ opacity: 1, y: 0, rotate: idx === 1 ? 1.5 : -1.5 }}
                                        viewport={{ once: true, amount: 0.05 }}
                                        transition={{ type: 'spring', stiffness: 220, damping: 20, delay: idx * 0.08 }}
                                        className="flex flex-col items-center text-center"
                                    >
                                        <div className="h-48 w-48 overflow-hidden rounded-full border-4 border-white bg-gradient-to-b from-amber-50 to-orange-100/70 shadow-[0_22px_36px_-12px_rgba(0,0,0,0.35)]">
                                            <img
                                                src={item.imageUrl}
                                                alt={item.name}
                                                className={
                                                    String(item.imageUrl || '').startsWith('/hero-')
                                                        ? 'h-full w-full object-contain p-2 drop-shadow-md'
                                                        : 'h-full w-full object-cover'
                                                }
                                            />
                                        </div>

                                        {/* Orange Price Tag Card */}
                                        <div className="-mt-6 relative z-10 flex w-full max-w-[230px] items-center justify-between gap-2 rounded-2xl bg-[#f27b13] px-4 py-3 text-white shadow-xl">
                                            <div className="text-left min-w-0">
                                                <p className="truncate text-xs font-extrabold uppercase tracking-wide">
                                                    {item.name}
                                                </p>
                                                <p className="text-sm font-black">
                                                    {formatMoney(item.price, currency)}
                                                </p>
                                            </div>
                                            <button
                                                type="button"
                                                onClick={() => handleQuickAdd(item)}
                                                className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#1a120d] text-white hover:scale-110 transition-transform cursor-pointer"
                                                aria-label={`Quick add ${item.name}`}
                                            >
                                                <Plus className="h-4 w-4" />
                                            </button>
                                        </div>
                                    </motion.div>
                                </Tilt3DCard>
                            ))}
                        </div>
                    </motion.div>
                </div>
            </section>

            {/* =============== BAND 3.5: KITCHEN SPOTLIGHT + OUTLINE ACCORDION =============== */}
            {activeLoupe && (
                <section className="studio-dots relative overflow-hidden bg-[#f4f1ea] px-5 sm:px-8 lg:px-12 py-24 sm:py-28">
                    <div className="mx-auto grid w-full max-w-[1600px] grid-cols-1 items-center gap-14 lg:grid-cols-12">
                        {/* Left: Clean Dish Photo Card (No Magnifier Lens) */}
                        <BlurReveal className="lg:col-span-6">
                            <Tilt3DCard maxTilt={8} className="relative mx-auto aspect-square w-full max-w-[460px]">
                                <motion.div
                                    animate={{ backgroundColor: activeLoupe.accent }}
                                    transition={{ duration: 0.6 }}
                                    className="pointer-events-none absolute inset-10 rounded-full opacity-25 blur-3xl"
                                />
                                <div className="relative h-full w-full overflow-hidden rounded-[2.25rem] border-4 border-white shadow-[0_36px_70px_-24px_rgba(26,18,13,0.38)] bg-stone-100">
                                    <AnimatePresence mode="wait">
                                        <motion.img
                                            key={activeLoupe.dish.id}
                                            src={activeLoupe.dish.imageUrl}
                                            alt={activeLoupe.dish.name}
                                            initial={{ opacity: 0, scale: 1.05 }}
                                            animate={{ opacity: 1, scale: 1 }}
                                            exit={{ opacity: 0, scale: 0.97 }}
                                            transition={{ duration: 0.38, ease: [0.22, 1, 0.36, 1] }}
                                            className="h-full w-full object-cover"
                                        />
                                    </AnimatePresence>
                                    <div className="pointer-events-none absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-black/45 to-transparent" />
                                    <div className="pointer-events-none absolute bottom-4 left-4 rounded-full bg-[#1a120d]/88 px-3.5 py-1.5 text-xs font-bold text-white shadow-lg backdrop-blur-sm">
                                        {activeLoupe.dish.name}
                                    </div>
                                </div>
                            </Tilt3DCard>
                        </BlurReveal>

                        {/* Right: Hollow-Outline Interactive Category Accordion */}
                        <div className="lg:col-span-6 space-y-6">
                            <BlurReveal>
                                <p className="text-xs font-extrabold uppercase tracking-[0.22em] text-orange-600">
                                    Look Closer
                                </p>
                                <h2 className="mt-2 font-display text-4xl sm:text-5xl uppercase leading-[0.94] text-[#1a120d]">
                                    Five Fresh Kitchens,
                                    <br />
                                    Crafted By Hand.
                                </h2>
                            </BlurReveal>

                            <div className="divide-y divide-stone-300/80 border-y border-stone-300/80">
                                {loupeCategories.map((entry, idx) => {
                                    const isOpen = idx === loupeCatIdx
                                    return (
                                        <div key={entry.id} className="py-3.5">
                                            <button
                                                type="button"
                                                onClick={() => setLoupeCatIdx(idx)}
                                                className="flex w-full items-baseline justify-between gap-3 text-left cursor-pointer group"
                                            >
                                                <span
                                                    className={`font-display text-3xl sm:text-4xl uppercase tracking-tight leading-none transition-all ${
                                                        isOpen ? 'text-[#1a120d]' : 'text-stroke-ink'
                                                    }`}
                                                >
                                                    {entry.name}
                                                </span>
                                                <span
                                                    className={`text-xs font-bold truncate max-w-[140px] ${
                                                        isOpen ? 'text-stone-900' : 'text-stone-400 group-hover:text-stone-600'
                                                    }`}
                                                >
                                                    {entry.dish.name}
                                                </span>
                                            </button>

                                            <AnimatePresence initial={false}>
                                                {isOpen && (
                                                    <motion.div
                                                        initial={{ height: 0, opacity: 0 }}
                                                        animate={{ height: 'auto', opacity: 1 }}
                                                        exit={{ height: 0, opacity: 0 }}
                                                        transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
                                                        className="overflow-hidden"
                                                    >
                                                        <div className="pt-3 pb-1 space-y-3">
                                                            <div
                                                                style={{ backgroundColor: entry.accent }}
                                                                className="h-0.5 w-24 rounded-full"
                                                            />
                                                            <p className="text-sm leading-relaxed text-stone-600">
                                                                {entry.dish.description}
                                                            </p>
                                                            <div className="flex flex-wrap items-center gap-4 text-xs font-semibold text-stone-700">
                                                                <span className="inline-flex items-center gap-1.5">
                                                                    <span
                                                                        style={{ backgroundColor: entry.accent }}
                                                                        className="h-2 w-2 rounded-full"
                                                                    />
                                                                    {entry.dish.veg ? 'Pure Veg' : 'Non-Veg Special'}
                                                                </span>
                                                                <span className="inline-flex items-center gap-1.5">
                                                                    <span
                                                                        style={{ backgroundColor: entry.accent }}
                                                                        className="h-2 w-2 rounded-full"
                                                                    />
                                                                    Ready in {entry.dish.prepTimeMinutes} min
                                                                </span>
                                                            </div>
                                                            <button
                                                                type="button"
                                                                onClick={() => handleQuickAdd(entry.dish)}
                                                                className="inline-flex items-center gap-1.5 border-b-2 border-[#1a120d] pb-0.5 text-sm font-extrabold text-[#1a120d] hover:text-orange-600 hover:border-orange-600 transition-colors cursor-pointer"
                                                            >
                                                                Add {entry.dish.name} · {formatMoney(entry.dish.price, currency)}
                                                                <ArrowRight className="h-3.5 w-3.5" />
                                                            </button>
                                                        </div>
                                                    </motion.div>
                                                )}
                                            </AnimatePresence>
                                        </div>
                                    )
                                })}
                            </div>
                        </div>
                    </div>
                </section>
            )}

            {/* =============== BAND 4: RED-ORANGE INTERACTIVE COOKING DIAL =============== */}
            <section className="relative overflow-hidden bg-[#dc3d1b] px-5 sm:px-8 lg:px-12 py-24 sm:py-28 text-white">
                <div className="mx-auto grid w-full max-w-[1600px] grid-cols-1 items-center gap-12 lg:grid-cols-12">
                    <div className="lg:col-span-5 space-y-5">
                        <p className="text-xs font-extrabold uppercase tracking-[0.22em] text-amber-200">
                            The Kitchen
                        </p>
                        <h2 className="font-display text-5xl uppercase leading-[0.95] sm:text-6xl">
                            Ninety Seconds
                            <br />
                            On Fire.
                        </h2>
                        <p className="text-sm leading-relaxed text-white/85">
                            Every QR order goes directly onto our live kitchen board. Click any stage around the dial to see how your plate moves from heat to table.
                        </p>

                        <div className="border-t border-white/25 pt-6 min-h-[120px]">
                            <AnimatePresence mode="wait">
                                <motion.div
                                    key={activeDial.badge}
                                    initial={{ opacity: 0, y: 18 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    exit={{ opacity: 0, y: -18 }}
                                    transition={{ duration: 0.35 }}
                                >
                                    <div className="flex items-baseline gap-3">
                                        <span className="font-display text-5xl sm:text-6xl text-amber-300">
                                            {activeDial.badge}
                                        </span>
                                        <span className="text-xs font-extrabold uppercase tracking-widest text-white/80">
                                            {activeDial.title}
                                        </span>
                                    </div>
                                    <p className="mt-2 text-sm text-white/85 leading-relaxed">
                                        {activeDial.desc}
                                    </p>
                                </motion.div>
                            </AnimatePresence>
                        </div>
                    </div>

                    {/* Interactive Rotating Radial Dial */}
                    <div className="lg:col-span-7 flex items-center justify-center">
                        <div className="relative flex h-[340px] w-[340px] sm:h-[420px] sm:w-[420px] items-center justify-center">
                            {/* Top pointer triangle */}
                            <div className="absolute -top-2 left-1/2 -translate-x-1/2 z-20 h-0 w-0 border-x-[10px] border-t-[14px] border-x-transparent border-t-amber-300" />

                            {/* Rotating tick ring */}
                            <motion.svg
                                animate={{ rotate: -activeDial.angle }}
                                transition={{ type: 'spring', stiffness: 120, damping: 18 }}
                                viewBox="0 0 360 360"
                                className="absolute inset-0 h-full w-full"
                            >
                                <circle
                                    cx="180"
                                    cy="180"
                                    r="156"
                                    fill="none"
                                    stroke="rgba(255,255,255,0.28)"
                                    strokeWidth="2"
                                    strokeDasharray="4 10"
                                />
                                {Array.from({ length: 36 }).map((_, i) => {
                                    const rad = (i * 10 * Math.PI) / 180
                                    const x1 = 180 + Math.cos(rad) * 148
                                    const y1 = 180 + Math.sin(rad) * 148
                                    const x2 = 180 + Math.cos(rad) * (i % 6 === 0 ? 132 : 140)
                                    const y2 = 180 + Math.sin(rad) * (i % 6 === 0 ? 132 : 140)
                                    return (
                                        <line
                                            key={i}
                                            x1={x1}
                                            y1={y1}
                                            x2={x2}
                                            y2={y2}
                                            stroke="white"
                                            strokeOpacity={i % 6 === 0 ? 0.95 : 0.4}
                                            strokeWidth={i % 6 === 0 ? 3 : 1.5}
                                        />
                                    )
                                })}
                            </motion.svg>

                            {/* Overhead center sizzling image */}
                            <motion.div
                                animate={{ rotate: activeDial.angle * 0.2 }}
                                transition={{ type: 'spring', stiffness: 120, damping: 20 }}
                                className="relative z-10 h-44 w-44 sm:h-56 sm:w-56 overflow-hidden rounded-full border-4 border-white/80 shadow-[0_25px_55px_rgba(0,0,0,0.5)]"
                            >
                                <img
                                    src="/hero-food.jpg"
                                    alt="Sizzling dish on live fire"
                                    className="h-full w-full object-cover"
                                />
                            </motion.div>

                            {/* 6 Clickable Stage Pills around the Dial */}
                            {DIAL_STAGES.map((stage, idx) => {
                                const rad = ((stage.angle - 90) * Math.PI) / 180
                                const radiusPct = 46
                                const left = `${50 + radiusPct * Math.cos(rad)}%`
                                const top = `${50 + radiusPct * Math.sin(rad)}%`
                                const isActive = idx === dialIdx
                                return (
                                    <button
                                        key={stage.badge}
                                        type="button"
                                        onClick={() => setDialIdx(idx)}
                                        style={{ left, top }}
                                        className={`absolute z-20 -translate-x-1/2 -translate-y-1/2 rounded-full px-3 py-1.5 text-xs font-extrabold shadow-lg transition-all cursor-pointer ${
                                            isActive
                                                ? 'bg-amber-300 text-[#1a120d] scale-115'
                                                : 'bg-[#1a120d]/90 text-white hover:scale-105'
                                        }`}
                                    >
                                        {stage.badge}
                                    </button>
                                )
                            })}
                        </div>
                    </div>
                </div>
            </section>

            {/* =============== BAND 5: COLOR-SWEEPING GUEST REVIEWS =============== */}
            <motion.section
                animate={{ backgroundColor: activeReview.bg }}
                transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
                className="relative overflow-hidden px-5 sm:px-8 lg:px-12 py-24 sm:py-28 text-[#1a120d]"
            >
                <div className="mx-auto grid w-full max-w-[1600px] grid-cols-1 items-center gap-12 lg:grid-cols-12">
                    <div className="lg:col-span-7 space-y-6">
                        <p className="text-xs font-extrabold uppercase tracking-[0.22em] text-[#1a120d]/70">
                            — Overheard At The Table
                        </p>

                        <AnimatePresence mode="wait">
                            <motion.div
                                key={activeReview.name}
                                initial={{ opacity: 0, x: -30 }}
                                animate={{ opacity: 1, x: 0 }}
                                exit={{ opacity: 0, x: 30 }}
                                transition={{ duration: 0.4 }}
                                className="space-y-5"
                            >
                                <blockquote className="font-display text-4xl sm:text-5xl lg:text-6xl uppercase leading-[1.02] text-[#1a120d]">
                                    &ldquo;{activeReview.quoteBefore}
                                    <span className="inline-block bg-[#1a120d] px-3 py-0.5 text-white -rotate-1">
                                        {activeReview.highlight}
                                    </span>
                                    &rdquo;
                                </blockquote>

                                <div className="flex items-center gap-3">
                                    <img
                                        src={activeReview.avatar}
                                        alt={activeReview.name}
                                        className="h-11 w-11 rounded-full border-2 border-[#1a120d] object-cover"
                                    />
                                    <div>
                                        <p className="text-sm font-extrabold">{activeReview.name}</p>
                                        <p className="text-xs font-medium text-[#1a120d]/75">
                                            {activeReview.role} · {activeReview.order}
                                        </p>
                                    </div>
                                </div>
                            </motion.div>
                        </AnimatePresence>

                        {/* Circular Avatar Switchers */}
                        <div className="flex items-center gap-3 pt-2">
                            {REVIEWS.map((r, idx) => (
                                <button
                                    key={r.name}
                                    type="button"
                                    onClick={() => setReviewIdx(idx)}
                                    className={`h-11 w-11 overflow-hidden rounded-full border-2 transition-all cursor-pointer ${
                                        idx === reviewIdx
                                            ? 'border-[#1a120d] scale-115 shadow-lg'
                                            : 'border-white/60 opacity-70 hover:opacity-100'
                                    }`}
                                    aria-label={`Read review from ${r.name}`}
                                >
                                    <img src={r.avatar} alt={r.name} className="h-full w-full object-cover" />
                                </button>
                            ))}
                            <button
                                type="button"
                                onClick={() => setReviewIdx((i) => (i + 1) % REVIEWS.length)}
                                className="flex h-11 w-11 items-center justify-center rounded-full bg-[#1a120d] text-white hover:scale-105 transition-transform cursor-pointer"
                                aria-label="Next review"
                            >
                                <ArrowRight className="h-4 w-4" />
                            </button>
                        </div>
                    </div>

                    <div className="lg:col-span-5 flex justify-center">
                        <AnimatePresence mode="wait">
                            <motion.div
                                key={activeReview.name}
                                initial={{ opacity: 0, rotate: 6, scale: 0.92 }}
                                animate={{ opacity: 1, rotate: 3, scale: 1 }}
                                exit={{ opacity: 0, rotate: -6, scale: 0.92 }}
                                transition={{ type: 'spring', stiffness: 200, damping: 20 }}
                                className="w-full max-w-md overflow-hidden rounded-[2rem] border-4 border-white shadow-[0_32px_60px_-18px_rgba(0,0,0,0.45)]"
                            >
                                <img
                                    src={activeReview.img}
                                    alt="Happy diners at ScanDine"
                                    className="h-80 sm:h-96 w-full object-cover"
                                />
                            </motion.div>
                        </AnimatePresence>
                    </div>
                </div>
            </motion.section>

            {/* =============== BAND 6: FIND US + CERAMIC PLAQUE + SCANNABLE QR =============== */}
            <section id="visit" ref={visitSectionRef} className="bg-[#fbf5ea] px-5 sm:px-8 lg:px-12 py-20 sm:py-28 scroll-mt-10">
                <div className="mx-auto w-full max-w-[1600px]">
                    <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end mb-10">
                        <div>
                            <p className="text-xs font-extrabold uppercase tracking-[0.22em] text-orange-600">
                                Find Us
                            </p>
                            <h2 className="mt-2 font-display text-5xl uppercase leading-[0.95] text-[#1a120d] sm:text-6xl">
                                Look For The
                                <br />
                                Amber Window.
                            </h2>
                        </div>
                        <div className="space-y-3 md:text-right">
                            <p className="text-sm font-semibold text-stone-600">
                                {restaurant?.address || '12 MG Road, Indiranagar, Bengaluru'}
                            </p>
                            <button
                                type="button"
                                onClick={() => setTablePickerOpen(true)}
                                className="inline-flex items-center gap-2 rounded-full bg-[#1a120d] px-5 py-2.5 text-xs font-bold text-white hover:bg-orange-600 transition-colors cursor-pointer"
                            >
                                Try QR Table Menu
                                <span className="flex h-5 w-5 items-center justify-center rounded-full bg-orange-500 text-white">
                                    <ArrowUpRight className="h-3 w-3" />
                                </span>
                            </button>
                        </div>
                    </div>

                    <div className="relative">
                        <div className="overflow-hidden rounded-[2rem] shadow-[0_28px_60px_-22px_rgba(26,18,13,0.4)]">
                            <motion.img
                                style={{ scale: visitImgScale }}
                                src="https://images.unsplash.com/photo-1552566626-52f8b828add9?auto=format&fit=crop&w=1500&q=85"
                                alt="ScanDine warm glowing restaurant storefront"
                                className="h-[340px] sm:h-[440px] w-full object-cover"
                            />
                        </div>

                        {/* Overlapping Ceramic Street Plaque */}
                        <motion.div
                            whileHover={{ rotate: 0, scale: 1.04 }}
                            className="hidden sm:flex absolute -bottom-6 left-8 -rotate-3 items-center divide-x-2 divide-stone-900 rounded-xl border-4 border-[#1a120d] bg-white px-5 py-3 shadow-2xl"
                        >
                            <div className="pr-4 leading-none">
                                <p className="text-[9px] font-bold uppercase tracking-widest text-rose-600">
                                    Indiranagar
                                </p>
                                <p className="font-display text-2xl text-[#1a120d]">MG ROAD</p>
                            </div>
                            <span className="pl-4 font-display text-3xl text-[#1a120d]">12</span>
                        </motion.div>

                        {/* Floating Real Scannable QR Sticker */}
                        <Tilt3DCard
                            maxTilt={14}
                            className="mt-6 sm:mt-0 sm:absolute sm:-bottom-8 sm:right-8 mx-auto w-fit rounded-2xl border-2 border-amber-400 bg-white p-4 text-center shadow-2xl"
                        >
                            <p className="text-[10px] font-extrabold uppercase tracking-widest text-orange-600 mb-2">
                                Scan Demo Table {firstTable?.tableNumber || 'T1'}
                            </p>
                            <QRCodeCanvas value={qrDemoUrl} size={118} level="H" includeMargin />
                            {firstTable && (
                                <Link
                                    to={`/table/${firstTable.qrToken}`}
                                    className="mt-2 inline-flex items-center gap-1 text-[11px] font-extrabold text-[#1a120d] hover:text-orange-600"
                                >
                                    <QrCode className="h-3 w-3" />
                                    Open Table {firstTable.tableNumber}
                                </Link>
                            )}
                        </Tilt3DCard>
                    </div>
                </div>
            </section>

            {/* =============== BAND 7: WARM ORANGE "HUNGRY?" FINAL CTA =============== */}
            <section
                ref={hungrySectionRef}
                className="relative overflow-hidden bg-[#ef7b13] px-5 sm:px-8 lg:px-12 py-24 sm:py-32 text-white"
            >
                <motion.p
                    style={{ scale: hungryWordScale }}
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 flex items-center justify-center font-display text-[22vw] leading-none uppercase text-white/90 select-none"
                >
                    HUNGRY?
                </motion.p>

                <div className="relative z-10 mx-auto flex w-full max-w-[1600px] flex-col items-center justify-between gap-10 md:flex-row">
                    <div className="max-w-sm space-y-2 text-center md:text-left">
                        <p className="text-xs font-extrabold uppercase tracking-[0.2em] text-[#1a120d]">
                            Ready In Minutes
                        </p>
                        <p className="text-sm font-semibold text-white">
                            Pick your dishes now and watch them hit the fire live on your table screen.
                        </p>
                    </div>

                    <motion.div
                        style={{ y: hungryFoodY }}
                        className="h-64 w-64 sm:h-80 sm:w-80 shrink-0"
                    >
                        <img
                            src="/hero-biryani.png"
                            alt="Order now from ScanDine"
                            className="h-full w-full object-contain drop-shadow-[0_34px_38px_rgba(24,8,0,0.5)] animate-float-slow"
                        />
                    </motion.div>

                    <div className="flex flex-wrap items-center justify-center gap-3">
                        <Link
                            to="/menu"
                            className="inline-flex items-center gap-2 rounded-full bg-[#1a120d] px-6 py-3.5 text-sm font-extrabold text-white hover:bg-white hover:text-[#1a120d] transition-colors shadow-xl"
                        >
                            Order at your table
                            <ArrowRight className="h-4 w-4" />
                        </Link>
                        <a
                            href="#visit"
                            className="rounded-full border-2 border-white px-5 py-3 text-sm font-extrabold text-white hover:bg-white/15 transition-colors"
                        >
                            Find us
                        </a>
                    </div>
                </div>
            </section>

            {/* =============== BAND 8: ESPRESSO FOOTER WITH METALLIC KITCHEN TICKET RAIL =============== */}
            <footer className="bg-[#18110d] px-5 sm:px-8 lg:px-12 pb-10 pt-20 text-stone-200">
                <div className="mx-auto w-full max-w-[1600px]">
                    <div className="grid grid-cols-1 gap-12 lg:grid-cols-12 lg:items-start">
                        {/* Metallic Kitchen Ticket Rail with 3 Clipped Colored Tickets */}
                        <div className="lg:col-span-7">
                            <div className="ticket-rail relative h-5 w-full rounded-full">
                                <span className="absolute left-3 top-1/2 -translate-y-1/2 h-2.5 w-2.5 rounded-full bg-stone-900 shadow-inner" />
                                <span className="absolute right-3 top-1/2 -translate-y-1/2 h-2.5 w-2.5 rounded-full bg-stone-900 shadow-inner" />
                            </div>

                            <div className="mt-0 grid grid-cols-3 gap-4 px-2 sm:px-6">
                                {/* Orange Ticket */}
                                <motion.div
                                    whileHover={{ rotate: 0, y: 6 }}
                                    className="relative -mt-2 -rotate-2 rounded-b-xl bg-[#ef7b13] p-4 sm:p-5 text-[#1a120d] shadow-2xl origin-top transition-shadow"
                                >
                                    <span className="absolute -top-2 left-1/2 -translate-x-1/2 h-5 w-8 rounded-sm bg-[#2c2520] shadow" />
                                    <p className="mt-2 text-[10px] font-extrabold uppercase tracking-widest opacity-70">
                                        Menu
                                    </p>
                                    <ul className="mt-3 space-y-1.5 text-xs sm:text-sm font-bold">
                                        <li><Link to="/menu" className="hover:underline">Biryani</Link></li>
                                        <li><Link to="/menu" className="hover:underline">Starters</Link></li>
                                        <li><Link to="/menu" className="hover:underline">Mains</Link></li>
                                        <li><Link to="/menu" className="hover:underline">Cold Drinks</Link></li>
                                        <li><Link to="/menu" className="hover:underline">Desserts</Link></li>
                                    </ul>
                                </motion.div>

                                {/* Red Ticket */}
                                <motion.div
                                    whileHover={{ rotate: 0, y: 6 }}
                                    className="relative -mt-2 rotate-1 rounded-b-xl bg-[#dc3d1b] p-4 sm:p-5 text-white shadow-2xl origin-top"
                                >
                                    <span className="absolute -top-2 left-1/2 -translate-x-1/2 h-5 w-8 rounded-sm bg-[#2c2520] shadow" />
                                    <p className="mt-2 text-[10px] font-extrabold uppercase tracking-widest text-amber-200">
                                        Visit
                                    </p>
                                    <ul className="mt-3 space-y-1.5 text-xs sm:text-sm font-bold">
                                        <li>MG Road 12</li>
                                        <li>11:30 – 23:00</li>
                                        <li><a href="#visit" className="hover:underline">Directions</a></li>
                                        <li>{restaurant?.phone || '+91 98765 43210'}</li>
                                    </ul>
                                </motion.div>

                                {/* Lime Ticket */}
                                <motion.div
                                    whileHover={{ rotate: 0, y: 6 }}
                                    className="relative -mt-2 -rotate-1 rounded-b-xl bg-[#88cc19] p-4 sm:p-5 text-[#1a120d] shadow-2xl origin-top"
                                >
                                    <span className="absolute -top-2 left-1/2 -translate-x-1/2 h-5 w-8 rounded-sm bg-[#2c2520] shadow" />
                                    <p className="mt-2 text-[10px] font-extrabold uppercase tracking-widest opacity-70">
                                        ScanDine
                                    </p>
                                    <ul className="mt-3 space-y-1.5 text-xs sm:text-sm font-bold">
                                        <li><a href="#menu" className="hover:underline">Our Menu</a></li>
                                        <li><Link to="/login" className="hover:underline">Staff Login</Link></li>
                                        <li><button type="button" onClick={() => setTablePickerOpen(true)} className="hover:underline cursor-pointer">QR Demo</button></li>
                                    </ul>
                                </motion.div>
                            </div>
                        </div>

                        {/* Weekly Specials Newsletter */}
                        <div className="lg:col-span-5 space-y-4">
                            <p className="font-display text-3xl uppercase text-white">
                                The Weekend Spice List
                            </p>
                            <p className="text-sm text-stone-400">
                                Chef specials, seasonal dishes, and tasting nights — one short note every Friday.
                            </p>
                            {subscribed ? (
                                <div className="inline-flex items-center gap-2 rounded-full border border-emerald-500/40 bg-emerald-500/10 px-5 py-3 text-sm font-bold text-emerald-300">
                                    <Check className="h-4 w-4" />
                                    You&apos;re on the list!
                                </div>
                            ) : (
                                <form
                                    onSubmit={(e) => {
                                        e.preventDefault()
                                        if (newsletterEmail.trim()) setSubscribed(true)
                                    }}
                                    className="flex items-center rounded-full border border-white/15 bg-white/5 p-1.5 focus-within:border-amber-400"
                                >
                                    <input
                                        type="email"
                                        required
                                        value={newsletterEmail}
                                        onChange={(e) => setNewsletterEmail(e.target.value)}
                                        placeholder="you@example.com"
                                        className="flex-1 bg-transparent px-4 py-2 text-sm text-white placeholder-stone-500 outline-none"
                                    />
                                    <button
                                        type="submit"
                                        className="btn-amber inline-flex items-center gap-1.5 rounded-full px-5 py-2.5 text-xs font-extrabold cursor-pointer"
                                    >
                                        Sign up
                                        <ArrowRight className="h-3.5 w-3.5" />
                                    </button>
                                </form>
                            )}
                        </div>
                    </div>

                    <div className="mt-16 flex flex-wrap items-center justify-between gap-4 border-t border-white/10 pt-6 text-xs text-stone-500">
                        <div className="flex items-center gap-2">
                            <span className="font-brand italic text-lg font-extrabold text-white">
                                {restaurant?.restaurantName || 'ScanDine'}
                            </span>
                            <span>• Scan • Fire • Serve</span>
                        </div>
                        <p>© {new Date().getFullYear()} {restaurant?.restaurantName || 'ScanDine'}. Crafted live on fire.</p>
                    </div>
                </div>
            </footer>

            {/* Table Picker Modal */}
            <AnimatePresence>
                {tablePickerOpen && (
                    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
                        <motion.div
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            onClick={() => setTablePickerOpen(false)}
                            className="absolute inset-0 bg-black/65 backdrop-blur-xs"
                        />
                        <motion.div
                            initial={{ scale: 0.9, opacity: 0, rotateX: 16 }}
                            animate={{ scale: 1, opacity: 1, rotateX: 0 }}
                            exit={{ scale: 0.9, opacity: 0 }}
                            className="relative z-10 w-full max-w-md rounded-3xl bg-white p-6 shadow-2xl"
                        >
                            <div className="flex items-center justify-between mb-4">
                                <div>
                                    <h3 className="text-lg font-extrabold text-[#1a120d]">Choose Your Table</h3>
                                    <p className="text-xs text-stone-500">
                                        Simulate scanning a QR sticker on any table.
                                    </p>
                                </div>
                                <button
                                    type="button"
                                    onClick={() => setTablePickerOpen(false)}
                                    className="rounded-xl p-1.5 text-stone-500 hover:bg-stone-100 cursor-pointer"
                                >
                                    <X className="h-5 w-5" />
                                </button>
                            </div>
                            <div className="grid grid-cols-2 gap-3">
                                {tables.map((tbl) => (
                                    <button
                                        key={tbl.id}
                                        type="button"
                                        onClick={() => {
                                            setTablePickerOpen(false)
                                            navigate(`/table/${tbl.qrToken}`)
                                        }}
                                        className="flex flex-col items-start rounded-2xl border border-stone-200 p-3.5 text-left hover:border-orange-500 hover:bg-amber-50 transition-colors cursor-pointer"
                                    >
                                        <span className="font-display text-xl text-[#1a120d]">
                                            Table {tbl.tableNumber}
                                        </span>
                                        <span className="text-xs text-stone-500">{tbl.label || 'Dine-In'}</span>
                                        <span
                                            className={`mt-2 text-[10px] font-bold uppercase ${
                                                tbl.status === 'OCCUPIED' ? 'text-orange-600' : 'text-emerald-600'
                                            }`}
                                        >
                                            {tbl.status}
                                        </span>
                                    </button>
                                ))}
                            </div>
                        </motion.div>
                    </div>
                )}
            </AnimatePresence>
        </div>
    )
}
