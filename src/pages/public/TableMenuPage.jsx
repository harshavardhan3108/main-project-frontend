import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import MenuExperience from '../../components/MenuExperience'
import { useCart } from '../../context/CartContext'
import { api } from '../../services/api'

export default function TableMenuPage() {
    const { qrToken } = useParams()
    const { switchScope } = useCart()
    const [pageData, setPageData] = useState(null)
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState('')

    useEffect(() => {
        switchScope(qrToken)
    }, [qrToken, switchScope])

    useEffect(() => {
        let cancelled = false
        api.pub
            .getTablePage(qrToken)
            .then((data) => {
                if (!cancelled) setPageData(data)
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
    }, [qrToken])

    if (loading) {
        return (
            <div className="min-h-dvh flex items-center justify-center bg-[#fbf5ea] px-4 text-[#1a120d]">
                <div className="flex flex-col items-center gap-3 text-center max-w-sm">
                    <div className="h-10 w-10 animate-spin rounded-full border-3 border-[#ef7b13] border-t-transparent" />
                    <p className="font-display text-2xl uppercase">Opening Your Table Menu</p>
                </div>
            </div>
        )
    }

    if (error || !pageData) {
        return (
            <div className="min-h-dvh flex items-center justify-center bg-[#14110f] px-4 text-center text-white">
                <div className="max-w-md rounded-3xl border border-white/10 bg-white/5 p-8 space-y-4">
                    <h1 className="text-2xl font-extrabold text-amber-300">Invalid Table QR</h1>
                    <p className="text-sm text-stone-300">
                        {error || 'This QR code is no longer active. Please ask our staff for assistance.'}
                    </p>
                    <Link to="/" className="btn-amber inline-flex rounded-full px-5 py-2.5 text-sm font-bold">
                        Back to Home
                    </Link>
                </div>
            </div>
        )
    }

    return (
        <MenuExperience
            restaurant={pageData.restaurant}
            categories={pageData.menu || []}
            activeTable={pageData.table}
            qrToken={qrToken}
            hasOpenSession={Boolean(pageData.currentSession)}
        />
    )
}
