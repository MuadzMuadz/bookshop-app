import { prisma } from "@/lib/prisma"
import { NextResponse } from "next/server"
import crypto from 'crypto'

// Midtrans Webhook/Notification Handler
export async function POST(request: Request) {
    try {
        const body = await request.json()

        const {
            order_id,
            transaction_status,
            fraud_status,
            signature_key,
            status_code,
            gross_amount,
        } = body

        // Verify signature
        const serverKey = process.env.MIDTRANS_SERVER_KEY!
        const expectedSignature = crypto
            .createHash('sha512')
            .update(`${order_id}${status_code}${gross_amount}${serverKey}`)
            .digest('hex')

        if (signature_key !== expectedSignature) {
            console.error('Invalid signature')
            return NextResponse.json({ error: 'Invalid signature' }, { status: 403 })
        }

        // Determine payment status
        let paymentStatus = 'pending'

        if (transaction_status === 'capture') {
            paymentStatus = fraud_status === 'accept' ? 'paid' : 'pending'
        } else if (transaction_status === 'settlement') {
            paymentStatus = 'paid'
        } else if (['cancel', 'deny', 'expire'].includes(transaction_status)) {
            paymentStatus = 'failed'
        }

        // Update order
        const order = await prisma.retailOrder.findUnique({
            where: { id: order_id },
            include: { items: true }
        })

        if (!order) {
            return NextResponse.json({ error: 'Order not found' }, { status: 404 })
        }

        if (order.paymentStatus !== paymentStatus) {
            await prisma.retailOrder.update({
                where: { id: order_id },
                data: {
                    paymentStatus,
                    amountPaid: paymentStatus === 'paid' ? order.total : 0,
                }
            })

            // If paid, deduct inventory
            if (paymentStatus === 'paid') {
                for (const item of order.items) {
                    await prisma.inventory.update({
                        where: { bookId: item.bookId },
                        data: {
                            totalQuantity: { decrement: item.quantity },
                        }
                    })

                    const inventory = await prisma.inventory.findUnique({
                        where: { bookId: item.bookId }
                    })

                    await prisma.stockMovement.create({
                        data: {
                            bookId: item.bookId,
                            movementType: 'retail_sold',
                            quantityBefore: (inventory?.totalQuantity || 0) + item.quantity,
                            quantityAfter: inventory?.totalQuantity || 0,
                            quantityChanged: -item.quantity,
                            referenceType: 'retail_order',
                            referenceId: order.id,
                        }
                    })
                }
            }
        }

        return NextResponse.json({ status: 'ok' })

    } catch (error) {
        console.error("Webhook error:", error)
        return NextResponse.json({ error: "Webhook processing failed" }, { status: 500 })
    }
}
