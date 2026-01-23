"use client"

import { useEffect, useRef } from "react"
import { Printer, Text, Line, Br, Cut, render } from "react-thermal-printer"
import { formatCurrency, formatDateTime } from "@/lib/utils"

interface ThermalReceiptViewProps {
    order: any
}

export function ThermalReceiptView({ order }: ThermalReceiptViewProps) {
    const receiptRef = useRef<HTMLDivElement>(null)

    useEffect(() => {
        async function generateReceipt() {
            const receipt = (
                <Printer type="epson" width={42}>
                    <Text align="center" bold={true} size={{ width: 2, height: 2 }}>
                        TOKUKU BAROKAH SUKSES
                    </Text>
                    <Text align="center">Jalan Pendidikan No. 123</Text>
                    <Text align="center">Telp: 0812-3456-7890</Text>
                    <Line />
                    <Text>Order #: {order.orderNumber.slice(-8)}</Text>
                    <Text>Date: {formatDateTime(order.createdAt)}</Text>
                    <Text>Cashier: Admin</Text>
                    <Line />
                    <Text bold={true}>Item              Qty     Total</Text>
                    <Line character="-" />
                    {order.items.map((item: any, index: number) => (
                        <Text key={index}>
                            {item.book.title.substring(0, 16).padEnd(16)} {String(item.quantity).padStart(3)} {formatCurrency(Number(item.totalPrice)).padStart(12)}
                        </Text>
                    ))}
                    <Line />
                    <Text bold={true} size={{ width: 1, height: 1 }}>
                        TOTAL: {formatCurrency(Number(order.total)).padStart(25)}
                    </Text>
                    <Br />
                    <Text>Payment: {order.paymentMethod.toUpperCase()}</Text>
                    {order.paymentMethod === 'cash' && (
                        <>
                            <Text>Paid: {formatCurrency(Number(order.amountPaid))}</Text>
                            <Text>Change: {formatCurrency(Number(order.changeAmount))}</Text>
                        </>
                    )}
                    <Line />
                    <Text align="center">Thank you for shopping!</Text>
                    <Text align="center">Please come again</Text>
                    <Br />
                    <Text align="center" size={{ width: 1, height: 1 }}>
                        Powered by BSMS
                    </Text>
                    <Cut />
                </Printer>
            )

            const data = await render(receipt)
            // For browser display, we'll show a preview instead
            if (receiptRef.current) {
                receiptRef.current.dataset.receiptData = JSON.stringify(Array.from(data))
            }
        }
        generateReceipt()
    }, [order])

    return (
        <div className="min-h-screen bg-white flex flex-col items-center justify-center p-4">
            {/* Receipt Preview */}
            <div
                ref={receiptRef}
                className="max-w-[80mm] w-full bg-white p-4 font-mono text-sm leading-tight border shadow-lg"
            >
                <div className="text-center border-b pb-4 mb-4 border-dashed border-slate-300">
                    <h1 className="font-bold text-lg mb-1">TOKUKU BAROKAH SUKSES</h1>
                    <p className="text-xs">Jalan Pendidikan No. 123</p>
                    <p className="text-xs">Telp: 0812-3456-7890</p>
                </div>

                <div className="mb-4 text-xs">
                    <div className="flex justify-between">
                        <span>Order #:</span>
                        <span>{order.orderNumber.slice(-8)}</span>
                    </div>
                    <div className="flex justify-between">
                        <span>Date:</span>
                        <span>{formatDateTime(order.createdAt)}</span>
                    </div>
                    <div className="flex justify-between">
                        <span>Cashier:</span>
                        <span>Admin</span>
                    </div>
                </div>

                <div className="border-b border-dashed border-slate-300 mb-4 pb-2">
                    <div className="grid grid-cols-12 font-bold mb-2">
                        <span className="col-span-6">Item</span>
                        <span className="col-span-2 text-right">Qty</span>
                        <span className="col-span-4 text-right">Total</span>
                    </div>
                    {order.items.map((item: any) => (
                        <div key={item.id} className="grid grid-cols-12 mb-1">
                            <span className="col-span-6 truncate pr-1">{item.book.title}</span>
                            <span className="col-span-2 text-right">{item.quantity}</span>
                            <span className="col-span-4 text-right">{formatCurrency(Number(item.totalPrice))}</span>
                        </div>
                    ))}
                </div>

                <div className="flex justify-between font-bold text-base mb-2">
                    <span>TOTAL</span>
                    <span>{formatCurrency(Number(order.total))}</span>
                </div>

                <div className="flex justify-between text-xs mb-1">
                    <span>Payment Method</span>
                    <span className="capitalize">{order.paymentMethod}</span>
                </div>

                {order.paymentMethod === 'cash' && (
                    <>
                        <div className="flex justify-between text-xs mb-1">
                            <span>Amount Paid</span>
                            <span>{formatCurrency(Number(order.amountPaid))}</span>
                        </div>
                        <div className="flex justify-between text-xs mb-1">
                            <span>Change</span>
                            <span>{formatCurrency(Number(order.changeAmount))}</span>
                        </div>
                    </>
                )}

                <div className="text-center mt-8 pt-4 border-t border-dashed border-slate-300">
                    <p>Thank you for shopping!</p>
                    <p className="text-xs mt-1">Please come again</p>
                    <p className="text-[10px] mt-4 text-slate-400">Powered by BSMS</p>
                </div>
            </div>

            {/* Actions */}
            <div className="mt-8 flex gap-4">
                <button
                    className="bg-indigo-600 text-white px-6 py-3 rounded-lg font-medium"
                    onClick={() => window.print()}
                >
                    Print Receipt
                </button>
                <button
                    className="bg-slate-200 text-slate-700 px-6 py-3 rounded-lg font-medium"
                    onClick={() => window.close()}
                >
                    Close
                </button>
            </div>
        </div>
    )
}
