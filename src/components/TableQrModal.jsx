import { useRef } from 'react'
import { QRCodeCanvas } from 'qrcode.react'
import { Download, ExternalLink, X } from 'lucide-react'

export default function TableQrModal({ table, onClose }) {
    const qrRef = useRef(null)
    if (!table) return null

    const qrUrl = `${window.location.origin}/table/${table.qrToken}`

    const handleDownload = () => {
        const canvas = qrRef.current?.querySelector('canvas')
        if (!canvas) return
        const pngUrl = canvas.toDataURL('image/png')
        const a = document.createElement('a')
        a.href = pngUrl
        a.download = `ScanDine-Table-${table.tableNumber}.png`
        a.click()
    }

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <div className="absolute inset-0 bg-black/60 backdrop-blur-xs" onClick={onClose} />
            <div className="relative z-10 w-full max-w-sm rounded-3xl bg-white p-6 text-center shadow-2xl">
                <button
                    type="button"
                    onClick={onClose}
                    className="absolute right-4 top-4 rounded-xl p-1.5 text-stone-400 hover:bg-stone-100 hover:text-stone-700 cursor-pointer"
                >
                    <X className="h-5 w-5" />
                </button>

                <p className="text-xs font-bold uppercase tracking-widest text-orange-600">ScanDine Table Sticker</p>
                <h3 className="mt-1 text-2xl font-extrabold text-stone-900">Table {table.tableNumber}</h3>
                {table.label && <p className="text-xs text-stone-500">{table.label}</p>}

                <div
                    ref={qrRef}
                    className="mx-auto my-5 inline-flex flex-col items-center rounded-2xl border-2 border-dashed border-amber-300 bg-[#fdfaf6] p-5"
                >
                    <QRCodeCanvas value={qrUrl} size={200} level="H" includeMargin />
                    <p className="mt-2 text-xs font-bold text-stone-700">Scan to view menu & order</p>
                </div>

                <p className="mb-4 break-all rounded-lg bg-stone-100 px-3 py-1.5 text-[11px] text-stone-600">
                    {qrUrl}
                </p>

                <div className="grid grid-cols-2 gap-2.5">
                    <button
                        type="button"
                        onClick={handleDownload}
                        className="btn-amber inline-flex items-center justify-center gap-1.5 rounded-xl px-4 py-2.5 text-sm font-bold cursor-pointer"
                    >
                        <Download className="h-4 w-4" />
                        Download
                    </button>
                    <a
                        href={`/table/${table.qrToken}`}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-stone-200 px-4 py-2.5 text-sm font-semibold text-stone-700 hover:bg-stone-50"
                    >
                        Open Menu
                        <ExternalLink className="h-3.5 w-3.5" />
                    </a>
                </div>
            </div>
        </div>
    )
}
