import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import { resolveImageUrl } from '../constants'

const CartContext = createContext(null)

const storageKeyFor = (scope) => `scandine_cart:${scope || 'preview'}`

const loadCart = (scope) => {
    try {
        const raw = localStorage.getItem(storageKeyFor(scope))
        const parsed = raw ? JSON.parse(raw) : []
        return Array.isArray(parsed) ? parsed : []
    } catch {
        return []
    }
}

export function CartProvider({ children }) {
    const [scope, setScope] = useState('preview')
    const [items, setItems] = useState(() => loadCart('preview'))

    const switchScope = useCallback((nextScope) => {
        const normalized = nextScope || 'preview'
        setScope(normalized)
        setItems(loadCart(normalized))
    }, [])

    useEffect(() => {
        try {
            localStorage.setItem(storageKeyFor(scope), JSON.stringify(items))
        } catch {
            // ignore quota errors
        }
    }, [scope, items])

    const addItem = useCallback((dish) => {
        setItems((prev) => {
            const idx = prev.findIndex((i) => i.id === dish.id)
            if (idx >= 0) {
                const next = [...prev]
                next[idx] = { ...next[idx], quantity: next[idx].quantity + 1 }
                return next
            }
            return [
                ...prev,
                {
                    id: dish.id,
                    name: dish.name,
                    price: Number(dish.price),
                    veg: dish.veg,
                    imageUrl: resolveImageUrl(dish.imageUrl),
                    quantity: 1,
                },
            ]
        })
    }, [])

    const decrementItem = useCallback((dishId) => {
        setItems((prev) =>
            prev
                .map((i) => (i.id === dishId ? { ...i, quantity: i.quantity - 1 } : i))
                .filter((i) => i.quantity > 0),
        )
    }, [])

    const clearCart = useCallback(() => setItems([]), [])

    const getQuantity = useCallback(
        (dishId) => items.find((i) => i.id === dishId)?.quantity || 0,
        [items],
    )

    const summary = useMemo(() => {
        const count = items.reduce((sum, i) => sum + i.quantity, 0)
        const subtotal = items.reduce((sum, i) => sum + i.price * i.quantity, 0)
        return { count, subtotal }
    }, [items])

    const value = {
        scope,
        items,
        count: summary.count,
        subtotal: summary.subtotal,
        switchScope,
        addItem,
        decrementItem,
        clearCart,
        getQuantity,
    }

    return <CartContext.Provider value={value}>{children}</CartContext.Provider>
}

export function useCart() {
    const ctx = useContext(CartContext)
    if (!ctx) throw new Error('useCart must be used inside CartProvider')
    return ctx
}
