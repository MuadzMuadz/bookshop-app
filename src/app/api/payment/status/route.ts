import { prisma } from "@/lib/prisma"
import { NextResponse } from "next/server"
import { getTransactionStatus } from "@/lib/midtrans"

export async function GET(request: Request) {
    try {
        const { searchParams } = new URL(request.url)
        const orderId = searchParams.get('orderId')

        if (!orderId) {
            return NextResponse.json({ error: "Order ID required" }, { status: 400 })
        }

        // Get status from Midtrans
        const midtransStatus = await getTransactionStatus(orderId)

        // Map Midtrans status to our payment status
        let paymentStatus = 'pending'
        const transactionStatus = midtransStatus.transaction_status

        if (transactionStatus === 'capture' || transactionStatus === 'settlement') {
            paymentStatus = 'paid'
        } else if (transactionStatus === 'deny' || transactionStatus === 'cancel' || transactionStatus === 'expire') {
            paymentStatus = 'failed'
        } else if (transactionStatus === 'pending') {
            paymentStatus = 'pending'
        }

        // Update order if status changed
        if (paymentStatus !== 'pending') {
            const order = await prisma.retailOrder.findUnique({
                where: { id: orderId },
                include: { items: true }
            })

            if (order && order.paymentStatus !== paymentStatus) {
                await prisma.retailOrder.update({
                    where: { id: orderId },
                    data: {
                        paymentStatus,
                        amountPaid: paymentStatus === 'paid' ? order.total : 0,
                    }
                })

                // If paid, deduct inventory
                if (paymentStatus === 'paid') {
                    for (const item of order.items) {
                        // Update inventory
                        await prisma.inventory.update({
                            where: { bookId: item.bookId },
                            data: {
                                totalQuantity: { decrement: item.quantity },
                            }
                        })

                        // Log stock movement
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
        }

        return NextResponse.json({
            orderId,
            paymentStatus,
            midtransStatus,
        })

    } catch (error) {
        console.error("Check status failed:", error)
        return NextResponse.json({ error: "Failed to check status" }, { status: 500 })
    }
}
