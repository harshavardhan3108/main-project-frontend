import { CheckCircle2, Printer, X } from 'lucide-react'
import { formatMoney } from '../constants'

export default function BillPrintModal({ bill, paying, onPay, onClose }) {
    if (!bill) return null
    const currency = bill.restaurant?.currencySymbol || '₹'

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <div className="absolute inset-0 bg-black/60 backdrop-blur-xs no-print" onClick={onClose} />
            <div className="relative z-10 w-full max-w-md overflow-hidden rounded-3xl bg-white shadow-2xl">
                <div className="flex items-center justify-between border-b border-stone-200 px-5 py-4 no-print">
                    <h3 className="text-base font-extrabold text-stone-900">
                        Table {bill.tableNumber} Bill
                    </h3>
                    <button
                        type="button"
                        onClick={onClose}
                        className="rounded-xl p-1.5 text-stone-400 hover:bg-stone-100 cursor-pointer"
                    >
                        <X className="h-5 w-5" />
                    </button>
                </div>

                {/* Printable Receipt Body */}
                <div id="printable-bill" className="p-6 text-stone-900">
                    <div className="border-b border-dashed border-stone-300 pb-4 text-center">
                        <h2 className="font-display text-2xl font-bold">{bill.restaurant?.restaurantName || 'ScanDine'}</h2>
                        {bill.restaurant?.address && (
                            <p className="mt-1 text-xs text-stone-500">{bill.restaurant.address}</p>
                        )}
                        {bill.restaurant?.phone && (
                            <p className="text-xs text-stone-500">{bill.restaurant.phone}</p>
                        )}
                    </div>

                    <div className="flex justify-between py-3 text-xs text-stone-600 border-b border-dashed border-stone-300">
                        <span>
                            <strong>Table:</strong> {bill.tableNumber}
                        </span>
                        <span>
                            <strong>Bill:</strong> {bill.sessionCode}
                        </span>
                    </div>

                    <div className="py-3 space-y-2 border-b border-dashed border-stone-300">
                        {bill.items.length === 0 ? (
                            <p className="text-center text-sm text-stone-400 py-4">No active items on this bill.</p>
                        ) : (
                            bill.items.map((item, idx) => (
                                <div key={`${item.name}-${idx}`} className="flex items-center justify-between text-sm">
                                    <div>
                                        <span className="font-semibold">{item.name}</span>
                                        <span className="ml-1.5 text-xs text-stone-500">
                                            × {item.quantity} ({formatMoney(item.unitPrice, currency)})
                                        </span>
                                    </div>
                                    <span className="font-semibold">{formatMoney(item.lineTotal, currency)}</span>
                                </div>
                            ))
                        )}
                    </div>

                    <div className="pt-3 space-y-1.5 text-sm">
                        <div className="flex justify-between text-stone-600">
                            <span>Subtotal</span>
                            <span>{formatMoney(bill.subtotal, currency)}</span>
                        </div>
                        <div className="flex justify-between text-stone-600">
                            <span>GST / Tax ({bill.taxPercent}%)</span>
                            <span>{formatMoney(bill.taxAmount, currency)}</span>
                        </div>
                        <div className="flex justify-between border-t border-stone-200 pt-2 text-lg font-extrabold">
                            <span>Total</span>
                            <span>{formatMoney(bill.totalAmount, currency)}</span>
                        </div>
                    </div>

                    <p className="mt-5 text-center text-[11px] text-stone-400">
                        Status: <strong>{bill.status}</strong> • Thank you for dining with us!
                    </p>
                </div>

                {/* Modal Action Buttons */}
                <div className="flex items-center gap-2.5 border-t border-stone-200 bg-stone-50 px-5 py-4 no-print">
                    <button
                        type="button"
                        onClick={() => window.print()}
                        className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl border border-stone-300 bg-white py-2.5 text-sm font-semibold text-stone-800 hover:bg-stone-100 cursor-pointer"
                    >
                        <Printer className="h-4 w-4" />
                        Print Bill
                    </button>
                    {bill.status === 'OPEN' && (
                        <button
                            type="button"
                            disabled={paying}
                            onClick={() => onPay(bill.sessionId)}
                            className="btn-amber inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl py-2.5 text-sm font-bold cursor-pointer"
                        >
                            <CheckCircle2 className="h-4 w-4" />
                            {paying ? 'Closing...' : 'Mark Paid'}
                        </button>
                    )}
                </div>
            </div>
        </div>
    )
}
