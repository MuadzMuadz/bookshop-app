"use client"

import { formatCurrency, formatDate } from "@/lib/utils"

interface InvoiceViewProps {
    order: any
}

export function InvoiceView({ order }: InvoiceViewProps) {
    return (
        <div className="max-w-4xl mx-auto bg-white p-8 print:p-0">
            {/* Header */}
            <div className="flex justify-between items-start border-b pb-8 mb-8">
                <div>
                    <h1 className="text-3xl font-bold text-slate-900 mb-2">INVOICE</h1>
                    <p className="text-slate-500 font-mono">#{order.orderNumber}</p>
                </div>
                <div className="text-right">
                    <h2 className="text-xl font-bold text-indigo-600 mb-1">TOKUKU BAROKAH SUKSES</h2>
                    <p className="text-slate-500 text-sm">Jalan Pendidikan No. 123</p>
                    <p className="text-slate-500 text-sm">Jakarta, Indonesia</p>
                    <p className="text-slate-500 text-sm">admin@bsms.com</p>
                </div>
            </div>

            {/* Info Grid */}
            <div className="grid grid-cols-2 gap-8 mb-8">
                <div>
                    <h3 className="text-xs font-bold uppercase text-slate-400 mb-2">Bill To</h3>
                    <p className="font-bold text-slate-900">{order.reseller.name}</p>
                    <p className="text-slate-600 text-sm">{order.reseller.address || "No address provided"}</p>
                    <p className="text-slate-600 text-sm">{order.reseller.phone}</p>
                    <p className="text-slate-600 text-sm">{order.reseller.contactPerson}</p>
                </div>
                <div className="text-right">
                    <div className="mb-2">
                        <span className="text-xs font-bold uppercase text-slate-400 mr-4">Invoice Date:</span>
                        <span className="font-bold text-slate-900">{formatDate(order.createdAt)}</span>
                    </div>
                    <div className="mb-2">
                        <span className="text-xs font-bold uppercase text-slate-400 mr-4">Due Date:</span>
                        <span className="font-bold text-slate-900">{order.dueDate ? formatDate(order.dueDate) : '-'}</span>
                    </div>
                    <div>
                        <span className="text-xs font-bold uppercase text-slate-400 mr-4">Status:</span>
                        <span className="font-bold uppercase text-indigo-600">{order.paymentStatus}</span>
                    </div>
                </div>
            </div>

            {/* Items Table */}
            <table className="w-full mb-8">
                <thead className="bg-slate-50 border-b-2 border-slate-100">
                    <tr>
                        <th className="py-3 px-4 text-left text-xs font-bold uppercase text-slate-500">Item Description</th>
                        <th className="py-3 px-4 text-center text-xs font-bold uppercase text-slate-500">Qty</th>
                        <th className="py-3 px-4 text-right text-xs font-bold uppercase text-slate-500">Unit Price</th>
                        <th className="py-3 px-4 text-right text-xs font-bold uppercase text-slate-500">Total</th>
                    </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                    {order.items.map((item: any) => (
                        <tr key={item.id}>
                            <td className="py-3 px-4">
                                <p className="font-medium text-slate-900">{item.book.title}</p>
                                <p className="text-xs text-slate-500 tabular-nums">{item.book.isbn}</p>
                            </td>
                            <td className="py-3 px-4 text-center text-slate-600">{item.quantityOrdered}</td>
                            <td className="py-3 px-4 text-right text-slate-600 tabular-nums">{formatCurrency(Number(item.unitPrice))}</td>
                            <td className="py-3 px-4 text-right font-medium text-slate-900 tabular-nums">{formatCurrency(Number(item.totalPrice))}</td>
                        </tr>
                    ))}
                </tbody>
            </table>

            {/* Totals */}
            <div className="flex justify-end mb-12">
                <div className="w-64 space-y-2">
                    <div className="flex justify-between text-slate-600">
                        <span>Subtotal:</span>
                        <span className="tabular-nums">{formatCurrency(Number(order.subtotal))}</span>
                    </div>
                    <div className="flex justify-between text-slate-600">
                        <span>Tax (0%):</span>
                        <span className="tabular-nums">{formatCurrency(Number(order.tax))}</span>
                    </div>
                    <div className="flex justify-between text-slate-600">
                        <span>Discount:</span>
                        <span className="tabular-nums text-red-500">-{formatCurrency(Number(order.discountAmount))}</span>
                    </div>
                    <div className="flex justify-between border-t border-slate-200 pt-2 text-lg font-bold text-slate-900">
                        <span>Total:</span>
                        <span className="tabular-nums">{formatCurrency(Number(order.total))}</span>
                    </div>
                </div>
            </div>

            {/* Footer */}
            <div className="text-center text-slate-500 text-sm border-t pt-8">
                <p>Thank you for your business!</p>
                <p className="mt-1">Please include the invoice number in your payment reference.</p>
            </div>

            {/* Print Button */}
            <div className="print:hidden fixed bottom-8 right-8">
                <button
                    className="bg-indigo-600 hover:bg-indigo-700 text-white px-6 py-3 rounded-full shadow-lg font-medium transition-colors flex items-center gap-2"
                    onClick={() => window.print()}
                >
                    <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="6 9 6 2 18 2 18 9"></polyline><path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2-2v5a2 2 0 0 1-2 2h-2"></path><rect x="6" y="14" width="12" height="8"></rect></svg>
                    Print / Save PDF
                </button>
            </div>
        </div>
    )
}
