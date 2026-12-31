import { useEffect, useState } from 'react'
import MenuExperience from '../../components/MenuExperience'
import { useCart } from '../../context/CartContext'
import { api } from '../../services/api'

const MENU_CACHE_KEY = 'scandine_public_menu_cache_v1'

const readCache = () => {
    try {
        const raw = localStorage.getItem(MENU_CACHE_KEY)
        return raw ? JSON.parse(raw) : null
    } catch {
        return null
    }
}

export default function LandingPage() {
    const { switchScope } = useCart()
    const cached = readCache()
    const [restaurant, setRestaurant] = useState(cached?.restaurant || null)
    const [categories, setCategories] = useState(Array.isArray(cached?.categories) ? cached.categories : [])
    const [tables, setTables] = useState(Array.isArray(cached?.tables) ? cached.tables : [])
    const [loading, setLoading] = useState(!cached)
    const [slowLoad, setSlowLoad] = useState(false)
    const [error, setError] = useState('')

    useEffect(() => {
        switchScope('preview')
    }, [switchScope])

    useEffect(() => {
        let cancelled = false
        const slowTimer = setTimeout(() => {
            if (!cancelled) setSlowLoad(true)
        }, 3500)

        Promise.all([api.pub.getMenu(), api.pub.getTables()])
            .then(([menuRes, tablesRes]) => {
                if (cancelled) return
                const nextRestaurant = menuRes.restaurant
                const nextCategories = Array.isArray(menuRes.categories) ? menuRes.categories : []
                const nextTables = Array.isArray(tablesRes) ? tablesRes : []
                setRestaurant(nextRestaurant)
                setCategories(nextCategories)
                setTables(nextTables)
                setError('')
                try {
                    localStorage.setItem(
                        MENU_CACHE_KEY,
                        JSON.stringify({
                            restaurant: nextRestaurant,
                            categories: nextCategories,
                            tables: nextTables,
                            savedAt: Date.now(),
                        }),
                    )
                } catch {
                    // ignore storage quota errors
                }
            })
            .catch((err) => {
                if (!cancelled && !cached) setError(err.message)
            })
            .finally(() => {
                clearTimeout(slowTimer)
                if (!cancelled) setLoading(false)
            })
        return () => {
            cancelled = true
            clearTimeout(slowTimer)
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [])

    if (loading) {
        return (
            <div className="min-h-dvh flex items-center justify-center bg-[#fbf5ea] px-4 text-[#1a120d]">
                <div className="flex flex-col items-center gap-3 text-center max-w-sm">
                    <div className="h-10 w-10 animate-spin rounded-full border-3 border-[#ef7b13] border-t-transparent" />
                    <p className="font-display text-2xl uppercase">Loading ScanDine Menu</p>
                    {slowLoad && (
                        <p className="text-xs text-stone-500">
                            Waking up the free server (first visit after idle takes ~30–50s). Thanks for waiting!
                        </p>
                    )}
                </div>
            </div>
        )
    }

    if (error) {
        return (
            <div className="min-h-dvh flex items-center justify-center bg-[#fbf5ea] px-4 text-center text-[#1a120d]">
                <div className="max-w-md rounded-3xl border border-stone-200 bg-white p-8 shadow-sm">
                    <h1 className="font-display text-2xl uppercase text-orange-600">Menu Unavailable</h1>
                    <p className="mt-2 text-sm text-stone-600">{error}</p>
                </div>
            </div>
        )
    }

    return (
        <MenuExperience
            restaurant={restaurant}
            categories={categories}
            tablesList={tables}
        />
    )
}
