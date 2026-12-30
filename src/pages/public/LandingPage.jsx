import { useEffect, useState } from 'react'
import MenuExperience from '../../components/MenuExperience'
import { useCart } from '../../context/CartContext'
import { api } from '../../services/api'

export default function LandingPage() {
    const { switchScope } = useCart()
    const [restaurant, setRestaurant] = useState(null)
    const [categories, setCategories] = useState([])
    const [tables, setTables] = useState([])
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState('')

    useEffect(() => {
        switchScope('preview')
    }, [switchScope])

    useEffect(() => {
        let cancelled = false
        Promise.all([api.pub.getMenu(), api.pub.getTables()])
            .then(([menuRes, tablesRes]) => {
                if (cancelled) return
                setRestaurant(menuRes.restaurant)
                setCategories(Array.isArray(menuRes.categories) ? menuRes.categories : [])
                setTables(Array.isArray(tablesRes) ? tablesRes : [])
            })
            .catch((err) => {
                if (!cancelled) setError(err.message)
            })
            .finally(() => {
                if (!cancelled) setLoading(false)
            })
        return () => {
            cancelled = true
        }
    }, [])

    if (loading) {
        return (
            <div className="min-h-dvh flex items-center justify-center bg-[#14110f] text-amber-200">
                <div className="flex flex-col items-center gap-3">
                    <div className="h-9 w-9 animate-spin rounded-full border-2 border-amber-400 border-t-transparent" />
                    <p className="text-sm font-medium">Loading ScanDine menu...</p>
                </div>
            </div>
        )
    }

    if (error) {
        return (
            <div className="min-h-dvh flex items-center justify-center bg-[#14110f] px-4 text-center text-white">
                <div className="max-w-md rounded-3xl border border-white/10 bg-white/5 p-8">
                    <h1 className="text-xl font-bold text-amber-300">Menu Unavailable</h1>
                    <p className="mt-2 text-sm text-stone-300">{error}</p>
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
