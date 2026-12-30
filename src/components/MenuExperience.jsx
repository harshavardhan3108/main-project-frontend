import { useEffect, useMemo, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import {
    ArrowRight,
    Clock,
    Minus,
    Plus,
    QrCode,
    Search,
    ShoppingBag,
    UtensilsCrossed,
    X,
} from 'lucide-react'
import { formatMoney, resolveImageUrl } from '../constants'
import { useCart } from '../context/CartContext'
import { api } from '../services/api'
import Tilt3DCard from './3d/Tilt3DCard'
import VegDot from './VegDot'

/**
 * Unified ScanDine Ordering Menu (/menu and /table/:qrToken):
 * Matches the bold Ferro x Strayfoot orange/cream identity, Anton display font,
 * floating dark pill navbar, and white "Your plate" pill with live dish thumbnail.
 */
export default function MenuExperience({
    restaurant,
    categories,
    activeTable,
    tablesList = [],
    qrToken,
    hasOpenSession = false,
}) {
    const navigate = useNavigate()
    const { items: cartItems, count, subtotal, addItem, decrementItem, clearCart, getQuantity } = useCart()

    const [selectedCategory, setSelectedCategory] = useState('ALL')
    const [vegFilter, setVegFilter] = useState('ALL') // ALL | VEG | NON_VEG
    const [searchQuery, setSearchQuery] = useState('')
    const [cartOpen, setCartOpen] = useState(false)
    const [tablePickerOpen, setTablePickerOpen] = useState(false)
    const [customerNote, setCustomerNote] = useState('')
    const [placing, setPlacing] = useState(false)
    const [orderError, setOrderError] = useState('')

    const currency = restaurant?.currencySymbol || '₹'
    const taxPercent = Number(restaurant?.taxPercent ?? 5)
    const estTax = subtotal * (taxPercent / 100)
    const estTotal = subtotal + estTax
    const lastCartItem = cartItems.length > 0 ? cartItems[cartItems.length - 1] : null

    const allDishes = useMemo(
        () => categories.flatMap((cat) => (cat.items || []).map((dish) => ({ ...dish, categoryName: cat.name }))),
        [categories],
    )

    const filteredDishes = useMemo(() => {
        const q = searchQuery.trim().toLowerCase()
        return allDishes.filter((dish) => {
            if (selectedCategory !== 'ALL' && dish.categoryName !== selectedCategory) return false
            if (vegFilter === 'VEG' && !dish.veg) return false
            if (vegFilter === 'NON_VEG' && dish.veg) return false
            if (q && !dish.name.toLowerCase().includes(q) && !(dish.description || '').toLowerCase().includes(q)) {
                return false
            }
            return true
        })
    }, [allDishes, selectedCategory, vegFilter, searchQuery])

    useEffect(() => {
        if (!cartOpen && !tablePickerOpen) return
        const prev = document.body.style.overflow
        document.body.style.overflow = 'hidden'
        return () => {
            document.body.style.overflow = prev
        }
    }, [cartOpen, tablePickerOpen])

    const handlePlaceOrder = async () => {
        if (!qrToken) {
            setCartOpen(false)
            setTablePickerOpen(true)
            return
        }
        if (cartItems.length === 0) return

        setPlacing(true)
        setOrderError('')
        try {
            await api.pub.placeOrder(qrToken, {
                items: cartItems.map((i) => ({ menuItemId: i.id, quantity: i.quantity })),
                customerNote: customerNote.trim(),
            })
            clearCart()
            setCustomerNote('')
            setCartOpen(false)
            navigate(`/table/${qrToken}/orders`)
        } catch (err) {
            setOrderError(err.message || 'Could not place order. Please try again.')
        } finally {
            setPlacing(false)
        }
    }

    return (
        <div className="min-h-dvh bg-[#fbf5ea] text-[#1a120d]">
            {/* Fixed Matching Floating Header */}
            <header className="fixed left-0 right-0 top-0 z-40 px-5 sm:px-8 lg:px-12 pt-4">
                <div className="mx-auto flex w-full max-w-[1680px] items-center justify-between gap-3">
                    <Link to="/" className="group flex items-center gap-2.5">
                        <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-[#1a120d] text-amber-400 shadow-lg transition-transform group-hover:-rotate-6">
                            <UtensilsCrossed className="h-5 w-5" />
                        </span>
                        <div className="leading-none">
                            <span className="block font-brand italic text-2xl font-extrabold text-white tracking-tight [text-shadow:0_2px_10px_rgba(0,0,0,0.3)]">
                                {restaurant?.restaurantName || 'ScanDine'}
                            </span>
                            <span className="block text-[9px] font-extrabold uppercase tracking-[0.22em] text-white/90 border-b border-white/70 pb-0.5">
                                Scan • Fire • Serve
                            </span>
                        </div>
                    </Link>

                    {/* Center Floating Dark Pill Bar */}
                    <nav className="hidden md:flex items-center gap-1 rounded-full bg-[#1a120d]/95 p-1.5 text-xs font-bold text-white shadow-2xl backdrop-blur-md">
                        <Link to="/" className="rounded-full px-4 py-2 text-stone-300 hover:text-white transition-colors">
                            Home
                        </Link>
                        <span className="rounded-full bg-[#ef7b13] px-4 py-2 text-[#1a120d]">
                            Menu
                        </span>
                        {qrToken && (
                            <Link
                                to={`/table/${qrToken}/orders`}
                                className="rounded-full px-4 py-2 text-emerald-300 hover:text-emerald-200 transition-colors"
                            >
                                My Orders
                            </Link>
                        )}
                        <span className="mx-1 h-4 w-px bg-white/15" />
                        {activeTable ? (
                            <span className="inline-flex items-center gap-1.5 rounded-full px-3.5 py-2 text-emerald-300">
                                <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 animate-pulse" />
                                Table {activeTable.tableNumber}
                            </span>
                        ) : (
                            <button
                                type="button"
                                onClick={() => setTablePickerOpen(true)}
                                className="inline-flex items-center gap-1.5 rounded-full px-3.5 py-2 text-amber-300 hover:text-amber-200 cursor-pointer"
                            >
                                <QrCode className="h-3.5 w-3.5" />
                                Select Table
                            </button>
                        )}
                        <Link to="/login" className="rounded-full px-3.5 py-2 text-stone-300 hover:text-white">
                            Staff
                        </Link>
                    </nav>

                    {/* Right Floating White "Your plate" Pill with Live Dish Thumbnail */}
                    <button
                        type="button"
                        onClick={() => setCartOpen(true)}
                        className="inline-flex items-center gap-2 rounded-full bg-white pl-3.5 pr-1.5 py-1.5 text-[#1a120d] shadow-xl hover:-translate-y-0.5 transition-all font-extrabold text-xs cursor-pointer"
                    >
                        <span>Your plate</span>
                        <span className="flex h-6 min-w-6 items-center justify-center rounded-full bg-[#1a120d] px-1.5 text-[11px] font-bold text-white">
                            {count}
                        </span>
                        {lastCartItem?.imageUrl ? (
                            <img
                                src={lastCartItem.imageUrl}
                                alt={lastCartItem.name}
                                className="h-7 w-7 rounded-full object-cover border border-amber-300"
                            />
                        ) : (
                            <span className="flex h-7 w-7 items-center justify-center rounded-full bg-amber-100 text-orange-600">
                                <ShoppingBag className="h-3.5 w-3.5" />
                            </span>
                        )}
                    </button>
                </div>
            </header>

            {/* Unified Vibrant Amber-Orange Banner Header */}
            <section className="relative overflow-hidden bg-[#ef7b13] px-5 sm:px-8 lg:px-12 pb-12 pt-28 text-white">
                <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_70%_40%,rgba(255,255,255,0.22),transparent_60%)]" />
                <div className="relative z-10 mx-auto flex w-full max-w-[1600px] flex-col gap-4 md:flex-row md:items-end md:justify-between">
                    <div>
                        <p className="text-xs font-extrabold uppercase tracking-[0.22em] text-[#1a120d]">
                            {activeTable ? `Dine-In · Table ${activeTable.tableNumber}` : 'ScanDine Full Menu'}
                        </p>
                        <h1 className="mt-1 font-display text-5xl sm:text-6xl lg:text-7xl uppercase leading-[0.92] text-white">
                            {activeTable ? `Table ${activeTable.tableNumber} Menu` : 'Our Full Menu'}
                        </h1>
                    </div>

                    <div className="flex flex-wrap items-center gap-2.5">
                        {qrToken && (
                            <Link
                                to={`/table/${qrToken}/orders`}
                                className="inline-flex items-center gap-2 rounded-full bg-[#1a120d] px-5 py-2.5 text-xs font-extrabold text-white hover:bg-white hover:text-[#1a120d] transition-colors shadow-lg"
                            >
                                <span
                                    className={`h-2 w-2 rounded-full ${
                                        hasOpenSession ? 'bg-emerald-400 animate-pulse' : 'bg-stone-400'
                                    }`}
                                />
                                View Live Order
                            </Link>
                        )}
                        {!activeTable && (
                            <button
                                type="button"
                                onClick={() => setTablePickerOpen(true)}
                                className="inline-flex items-center gap-2 rounded-full bg-[#1a120d] px-5 py-2.5 text-xs font-extrabold text-white hover:bg-white hover:text-[#1a120d] transition-colors shadow-lg cursor-pointer"
                            >
                                <QrCode className="h-3.5 w-3.5 text-amber-300" />
                                Pick Table To Order
                            </button>
                        )}
                    </div>
                </div>
            </section>

            {/* Warm Cream Menu Grid */}
            <main className="mx-auto w-full max-w-[1600px] px-5 sm:px-8 lg:px-12 pb-36 pt-10">
                {/* Category Pills + Search + Veg Filter */}
                <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
                    <div className="flex items-center gap-2 overflow-x-auto pb-1 no-scrollbar">
                        <button
                            type="button"
                            onClick={() => setSelectedCategory('ALL')}
                            className={`shrink-0 rounded-full px-4 py-2 text-xs font-extrabold uppercase tracking-wide transition-all cursor-pointer ${
                                selectedCategory === 'ALL'
                                    ? 'bg-[#1a120d] text-white shadow-md'
                                    : 'border border-stone-300 bg-white text-stone-700 hover:border-orange-500'
                            }`}
                        >
                            All
                        </button>
                        {categories.map((cat) => (
                            <button
                                key={cat.id}
                                type="button"
                                onClick={() => setSelectedCategory(cat.name)}
                                className={`shrink-0 rounded-full px-4 py-2 text-xs font-extrabold uppercase tracking-wide transition-all cursor-pointer ${
                                    selectedCategory === cat.name
                                        ? 'bg-[#ef7b13] text-[#1a120d] shadow-md'
                                        : 'border border-stone-300 bg-white text-stone-700 hover:border-orange-500'
                                }`}
                            >
                                {cat.name}
                            </button>
                        ))}
                    </div>

                    <div className="flex flex-wrap items-center gap-2.5">
                        <div className="relative flex-1 sm:w-56 sm:flex-none">
                            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-stone-400" />
                            <input
                                type="text"
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                                placeholder="Search dishes..."
                                className="w-full rounded-full border border-stone-300 bg-white py-2 pl-9 pr-4 text-sm outline-none focus:border-orange-500"
                            />
                        </div>

                        <div className="inline-flex rounded-full border border-stone-300 bg-white p-1 text-xs font-extrabold">
                            {[
                                { id: 'ALL', label: 'All' },
                                { id: 'VEG', label: 'Veg' },
                                { id: 'NON_VEG', label: 'Non-Veg' },
                            ].map((opt) => (
                                <button
                                    key={opt.id}
                                    type="button"
                                    onClick={() => setVegFilter(opt.id)}
                                    className={`rounded-full px-3 py-1.5 transition-colors cursor-pointer ${
                                        vegFilter === opt.id
                                            ? opt.id === 'VEG'
                                                ? 'bg-emerald-600 text-white'
                                                : opt.id === 'NON_VEG'
                                                  ? 'bg-rose-600 text-white'
                                                  : 'bg-[#1a120d] text-white'
                                            : 'text-stone-600 hover:text-stone-900'
                                    }`}
                                >
                                    {opt.label}
                                </button>
                            ))}
                        </div>
                    </div>
                </div>

                {/* Dish Grid */}
                {filteredDishes.length === 0 ? (
                    <div className="mt-14 rounded-3xl border border-dashed border-stone-300 bg-white p-12 text-center">
                        <p className="text-base font-bold text-stone-700">No dishes match your filter</p>
                        <button
                            type="button"
                            onClick={() => {
                                setSelectedCategory('ALL')
                                setVegFilter('ALL')
                                setSearchQuery('')
                            }}
                            className="mt-3 text-sm font-extrabold text-orange-600 hover:underline cursor-pointer"
                        >
                            Reset filters
                        </button>
                    </div>
                ) : (
                    <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                        {filteredDishes.map((dish, idx) => {
                            const qty = getQuantity(dish.id)
                            return (
                                <motion.div
                                    key={dish.id}
                                    initial={{ opacity: 0, y: 24 }}
                                    whileInView={{ opacity: 1, y: 0 }}
                                    viewport={{ once: true, amount: 0.12 }}
                                    transition={{ duration: 0.4, delay: Math.min(idx % 3, 2) * 0.06 }}
                                >
                                    <Tilt3DCard
                                        maxTilt={9}
                                        className="group flex flex-col overflow-hidden rounded-3xl border border-stone-200/90 bg-white shadow-sm hover:shadow-[0_22px_45px_-18px_rgba(26,18,13,0.28)] transition-shadow"
                                    >
                                        <div className="relative h-52 w-full overflow-hidden bg-stone-100">
                                            {dish.imageUrl ? (
                                                <img
                                                    src={resolveImageUrl(dish.imageUrl)}
                                                    alt={dish.name}
                                                    loading="lazy"
                                                    className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                                                />
                                            ) : (
                                                <div className="flex h-full items-center justify-center text-stone-400">
                                                    <UtensilsCrossed className="h-10 w-10" />
                                                </div>
                                            )}

                                            {dish.bestSeller && (
                                                <span
                                                    style={{ transform: 'translateZ(26px)' }}
                                                    className="absolute left-3 top-3 rounded-full bg-[#ef7b13] px-3 py-1 text-[11px] font-extrabold uppercase tracking-wide text-white shadow"
                                                >
                                                    Best Seller
                                                </span>
                                            )}
                                        </div>

                                        <div style={{ transform: 'translateZ(18px)' }} className="flex flex-1 flex-col p-5">
                                            <div className="flex items-start gap-2">
                                                <span className="mt-1">
                                                    <VegDot veg={dish.veg} />
                                                </span>
                                                <h3 className="font-display text-2xl uppercase leading-tight text-[#1a120d]">
                                                    {dish.name}
                                                </h3>
                                            </div>

                                            <p className="mt-1.5 line-clamp-2 flex-1 text-sm text-stone-500">
                                                {dish.description}
                                            </p>

                                            <div className="mt-3">
                                                <span className="inline-flex items-center gap-1 rounded-full bg-[#fbf5ea] px-2.5 py-1 text-xs font-semibold text-stone-700">
                                                    <Clock className="h-3 w-3 text-orange-600" />
                                                    {dish.prepTimeMinutes} min
                                                </span>
                                            </div>

                                            <div className="mt-4 flex items-center justify-between border-t border-dashed border-stone-200 pt-4">
                                                <span className="font-display text-2xl text-[#1a120d]">
                                                    {formatMoney(dish.price, currency)}
                                                </span>

                                                {qty === 0 ? (
                                                    <button
                                                        type="button"
                                                        onClick={() => addItem(dish)}
                                                        className="inline-flex items-center gap-1 rounded-full bg-[#1a120d] px-4 py-2 text-xs font-extrabold uppercase text-white hover:bg-[#ef7b13] transition-colors cursor-pointer"
                                                    >
                                                        <Plus className="h-3.5 w-3.5" />
                                                        Add
                                                    </button>
                                                ) : (
                                                    <div className="inline-flex items-center gap-2 rounded-full bg-[#1a120d] p-1 text-white shadow">
                                                        <button
                                                            type="button"
                                                            onClick={() => decrementItem(dish.id)}
                                                            className="flex h-7 w-7 items-center justify-center rounded-full hover:bg-white/15 cursor-pointer"
                                                        >
                                                            <Minus className="h-3.5 w-3.5" />
                                                        </button>
                                                        <span className="min-w-5 text-center text-sm font-bold">{qty}</span>
                                                        <button
                                                            type="button"
                                                            onClick={() => addItem(dish)}
                                                            className="flex h-7 w-7 items-center justify-center rounded-full bg-[#ef7b13] hover:brightness-110 cursor-pointer"
                                                        >
                                                            <Plus className="h-3.5 w-3.5" />
                                                        </button>
                                                    </div>
                                                )}
                                            </div>
                                        </div>
                                    </Tilt3DCard>
                                </motion.div>
                            )
                        })}
                    </div>
                )}
            </main>

            {/* Floating Sticky Bottom Ticket Bar */}
            <AnimatePresence>
                {count > 0 && (
                    <motion.div
                        initial={{ y: 100, opacity: 0 }}
                        animate={{ y: 0, opacity: 1 }}
                        exit={{ y: 100, opacity: 0 }}
                        transition={{ type: 'spring', stiffness: 360, damping: 28 }}
                        className="fixed bottom-5 left-4 right-4 z-40 mx-auto max-w-lg"
                    >
                        <div className="flex items-center justify-between gap-4 rounded-2xl bg-[#1a120d] px-5 py-3.5 text-white shadow-[0_22px_50px_rgba(0,0,0,0.45)]">
                            <div>
                                <p className="text-sm font-extrabold">
                                    {count} {count === 1 ? 'item' : 'items'} • {formatMoney(subtotal, currency)}
                                </p>
                                <p className="text-[11px] text-amber-300">
                                    {activeTable ? `Ordering for Table ${activeTable.tableNumber}` : 'Select a table to place order'}
                                </p>
                            </div>
                            <button
                                type="button"
                                onClick={() => setCartOpen(true)}
                                className="inline-flex items-center gap-1.5 rounded-full bg-[#ef7b13] px-5 py-2.5 text-xs font-extrabold uppercase text-[#1a120d] hover:bg-amber-300 transition-colors cursor-pointer"
                            >
                                Review Ticket
                                <ArrowRight className="h-4 w-4" />
                            </button>
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>

            {/* Order Ticket Drawer */}
            <AnimatePresence>
                {cartOpen && (
                    <div className="fixed inset-0 z-50 flex justify-end">
                        <motion.div
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            onClick={() => setCartOpen(false)}
                            className="absolute inset-0 bg-black/60 backdrop-blur-xs"
                        />
                        <motion.aside
                            initial={{ x: '100%' }}
                            animate={{ x: 0 }}
                            exit={{ x: '100%' }}
                            transition={{ type: 'spring', stiffness: 340, damping: 32 }}
                            className="relative z-10 flex h-full w-full max-w-md flex-col bg-[#fbf5ea] shadow-2xl"
                        >
                            <div className="flex items-center justify-between bg-[#ef7b13] px-5 py-4 text-white">
                                <div>
                                    <h2 className="font-display text-2xl uppercase">Order Ticket</h2>
                                    <p className="text-xs font-semibold text-white/90">
                                        {activeTable ? `Table ${activeTable.tableNumber} • Dine-In` : 'No table selected yet'}
                                    </p>
                                </div>
                                <button
                                    type="button"
                                    onClick={() => setCartOpen(false)}
                                    className="rounded-xl p-2 text-white hover:bg-black/15 cursor-pointer"
                                >
                                    <X className="h-5 w-5" />
                                </button>
                            </div>

                            <div className="flex-1 overflow-y-auto px-5 py-4">
                                {cartItems.length === 0 ? (
                                    <div className="flex h-full flex-col items-center justify-center text-center text-stone-500">
                                        <ShoppingBag className="h-12 w-12 text-stone-300 mb-3" />
                                        <p className="font-bold text-stone-700">Your plate is empty</p>
                                        <p className="text-sm mt-1">Add dishes from the menu.</p>
                                    </div>
                                ) : (
                                    <div className="space-y-3">
                                        {cartItems.map((item) => (
                                            <div
                                                key={item.id}
                                                className="flex items-center justify-between gap-3 rounded-2xl border border-stone-200 bg-white p-3"
                                            >
                                                <div className="flex items-center gap-3 min-w-0">
                                                    <div className="relative h-14 w-14 shrink-0 overflow-hidden rounded-xl bg-stone-100 border border-stone-200">
                                                        {item.imageUrl ? (
                                                            <img
                                                                src={item.imageUrl}
                                                                alt={item.name}
                                                                className="h-full w-full object-cover"
                                                            />
                                                        ) : (
                                                            <div className="flex h-full w-full items-center justify-center text-stone-400">
                                                                <UtensilsCrossed className="h-5 w-5" />
                                                            </div>
                                                        )}
                                                    </div>
                                                    <div className="min-w-0">
                                                        <div className="flex items-center gap-1.5">
                                                            <VegDot veg={item.veg} />
                                                            <p className="truncate text-sm font-bold text-[#1a120d]">
                                                                {item.name}
                                                            </p>
                                                        </div>
                                                        <p className="mt-0.5 text-xs text-stone-500">
                                                            {formatMoney(item.price, currency)} each
                                                        </p>
                                                    </div>
                                                </div>
                                                <div className="flex items-center gap-2 shrink-0">
                                                    <div className="inline-flex items-center gap-1.5 rounded-full bg-stone-100 p-1">
                                                        <button
                                                            type="button"
                                                            onClick={() => decrementItem(item.id)}
                                                            className="flex h-6 w-6 items-center justify-center rounded-full hover:bg-white cursor-pointer"
                                                        >
                                                            <Minus className="h-3 w-3" />
                                                        </button>
                                                        <span className="min-w-4 text-center text-xs font-bold">
                                                            {item.quantity}
                                                        </span>
                                                        <button
                                                            type="button"
                                                            onClick={() => addItem(item)}
                                                            className="flex h-6 w-6 items-center justify-center rounded-full hover:bg-white cursor-pointer"
                                                        >
                                                            <Plus className="h-3 w-3" />
                                                        </button>
                                                    </div>
                                                    <span className="min-w-14 text-right text-sm font-bold text-[#1a120d]">
                                                        {formatMoney(item.price * item.quantity, currency)}
                                                    </span>
                                                </div>
                                            </div>
                                        ))}

                                        <div className="pt-2">
                                            <label className="mb-1.5 block text-xs font-bold text-stone-600">
                                                Kitchen note (optional)
                                            </label>
                                            <textarea
                                                rows={2}
                                                value={customerNote}
                                                onChange={(e) => setCustomerNote(e.target.value)}
                                                placeholder="e.g., Less spicy, extra raita..."
                                                className="w-full rounded-xl border border-stone-200 bg-white px-3 py-2 text-sm outline-none focus:border-orange-500"
                                            />
                                        </div>
                                    </div>
                                )}
                            </div>

                            {cartItems.length > 0 && (
                                <div className="border-t border-dashed border-stone-300 bg-white px-5 py-4 space-y-3">
                                    {orderError && (
                                        <div className="rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-xs text-rose-700">
                                            {orderError}
                                        </div>
                                    )}
                                    <div className="space-y-1 text-sm">
                                        <div className="flex justify-between text-stone-600">
                                            <span>Subtotal</span>
                                            <span>{formatMoney(subtotal, currency)}</span>
                                        </div>
                                        <div className="flex justify-between text-stone-600">
                                            <span>GST / Tax ({taxPercent}%)</span>
                                            <span>{formatMoney(estTax, currency)}</span>
                                        </div>
                                        <div className="flex justify-between border-t border-stone-200 pt-2 text-base font-extrabold text-[#1a120d]">
                                            <span>Estimated Total</span>
                                            <span>{formatMoney(estTotal, currency)}</span>
                                        </div>
                                    </div>
                                    <button
                                        type="button"
                                        disabled={placing}
                                        onClick={handlePlaceOrder}
                                        className="w-full rounded-full bg-[#1a120d] py-3 text-sm font-extrabold uppercase text-white hover:bg-[#ef7b13] hover:text-[#1a120d] transition-colors cursor-pointer"
                                    >
                                        {placing
                                            ? 'Sending to Kitchen...'
                                            : qrToken
                                              ? `Send Order • ${formatMoney(estTotal, currency)}`
                                              : 'Select Table to Continue'}
                                    </button>
                                </div>
                            )}
                        </motion.aside>
                    </div>
                )}
            </AnimatePresence>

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
                            initial={{ scale: 0.9, opacity: 0 }}
                            animate={{ scale: 1, opacity: 1 }}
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
                                {tablesList.map((tbl) => (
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
