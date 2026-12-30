import { CheckCircle2, Database, RefreshCw, XCircle } from 'lucide-react'

export default function ConnectionBadge({ health, loading, error, onRefresh }) {
    const isUp = health?.status === 'UP' && health?.database?.status === 'UP'

    return (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm shadow-xs">
            <div className="flex flex-wrap items-center gap-4">
                <div className="flex items-center gap-2">
                    {isUp ? (
                        <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                    ) : (
                        <XCircle className="h-4 w-4 text-rose-500" />
                    )}
                    <span className="font-medium text-slate-700">Backend:</span>
                    <span className={isUp ? 'text-emerald-700 font-semibold' : 'text-rose-600 font-semibold'}>
                        {loading ? 'Checking...' : isUp ? 'Connected' : 'Disconnected'}
                    </span>
                </div>
                <div className="flex items-center gap-2 text-slate-600">
                    <Database className="h-4 w-4 text-indigo-500" />
                    <span className="font-medium text-slate-700">DB:</span>
                    <span>
                        {error
                            ? error
                            : health?.database
                              ? `${health.database.database} (${health.database.status})`
                              : 'Waiting...'}
                    </span>
                </div>
            </div>
            {onRefresh && (
                <button
                    type="button"
                    onClick={onRefresh}
                    disabled={loading}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-50 cursor-pointer"
                >
                    <RefreshCw className={`h-3.5 w-3.5 ${loading ? 'animate-spin' : ''}`} />
                    Refresh
                </button>
            )}
        </div>
    )
}
