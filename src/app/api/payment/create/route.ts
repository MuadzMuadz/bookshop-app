import { prisma } from "@/lib/prisma"
import { NextResponse } from "next/server"
import { generateOrderNumber } from "@/lib/utils"
import { createBankTransferTransaction, createQRISTransaction } from "@/lib/midtrans"
import { requireRole } from "@/lib/api-auth"

export async function POST(request: Request) {
    // Protect API: Staff, Owner, Admin can create payments
    const authError = await requireRole(['owner', 'admin', 'staff'])
    if (authError) return authError

    try {
        const data = await request.json()
        const { items, paymentMethod, bank } = data

        // Calculate totals
        const subtotal = items.reduce((acc: number, item: { unitPrice: number; quantity: number }) =>
            acc + (item.unitPrice * item.quantity), 0
        )
        const total = subtotal

        // Generate order number
        const orderNumber = generateOrderNumber('RET')

        // Create pending retail order first
        const order = await prisma.retailOrder.create({
            data: {
                orderNumber,
                subtotal,
                total,
                paymentMethod: paymentMethod === 'transfer' ? `transfer_${bank}` : 'qris',
                paymentStatus: 'pending',
                amountPaid: 0,
                changeAmount: 0,
                items: {
                    create: items.map((item: { bookId: string; quantity: number; unitPrice: number }) => ({
                        bookId: item.bookId,
                        quantity: item.quantity,
                        unitPrice: item.unitPrice,
                        totalPrice: item.unitPrice * item.quantity,
                    }))
                }
            },
            include: {
                items: {
                    include: {
                        book: true
                    }
                }
            }
        })

        // Prepare Midtrans params
        const midtransParams = {
            orderId: order.id,
            grossAmount: Math.round(total),
            items: order.items.map(item => ({
                id: item.bookId,
                name: item.book.title,
                price: Math.round(Number(item.unitPrice)),
                quantity: item.quantity,
            }))
        }

        let midtransResponse

        if (paymentMethod === 'transfer') {
            // Bank Transfer - create VA
            midtransResponse = await createBankTransferTransaction(
                midtransParams,
                bank as 'bca' | 'bni' | 'bri' | 'mandiri' | 'permata'
            )
        } else if (paymentMethod === 'qris') {
            // QRIS
            midtransResponse = await createQRISTransaction(midtransParams)
        }

        return NextResponse.json({
            order,
            midtrans: midtransResponse,
        }, { status: 201 })

    } catch (error) {
        console.error("Create payment failed:", error)
        return NextResponse.json({ error: "Failed to create payment" }, { status: 500 })
    }
}
