import { prisma } from "@/lib/prisma"
import { NextResponse } from "next/server"
import { generateOrderNumber } from "@/lib/utils"
import { requireRole } from "@/lib/api-auth"

export async function POST(request: Request) {
    // Protect API: Staff, Owner, Admin can checkout
    const authError = await requireRole(['owner', 'admin', 'staff'])
    if (authError) return authError

    try {
        const data = await request.json()
        const { items, paymentMethod, amountPaid } = data

        // Calculate totals
        const subtotal = items.reduce((acc: number, item: any) =>
            acc + (item.unitPrice * item.quantity), 0
        )
        const total = subtotal

        // Create retail order
        const order = await prisma.retailOrder.create({
            data: {
                orderNumber: generateOrderNumber('RET'),
                subtotal,
                total,
                paymentMethod,
                paymentStatus: 'paid',
                amountPaid,
                changeAmount: Math.max(0, amountPaid - total),
                items: {
                    create: items.map((item: any) => ({
                        bookId: item.bookId,
                        quantity: item.quantity,
                        unitPrice: item.unitPrice,
                        totalPrice: item.unitPrice * item.quantity,
                    }))
                }
            },
            include: { items: true }
        })

        // Update inventory - deduct stock
        for (const item of items) {
            // Update inventory
            await prisma.inventory.update({
                where: { bookId: item.bookId },
                data: {
                    totalQuantity: { decrement: item.quantity },
                    reservedRetail: { decrement: Math.min(item.quantity, 0) }, // If using reservations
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

        return NextResponse.json(order, { status: 201 })
    } catch (error) {
        console.error("Checkout failed:", error)
        return NextResponse.json({ error: "Checkout failed" }, { status: 500 })
    }
}
