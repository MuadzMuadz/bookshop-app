import { prisma } from "@/lib/prisma"
import { NextResponse } from "next/server"
import { generateOrderNumber } from "@/lib/utils"
import { requireRole } from "@/lib/api-auth"

export async function POST(request: Request) {
    // Protect API: Only owner and admin can create wholesale orders
    const authError = await requireRole(['owner', 'admin'])
    if (authError) return authError

    try {
        const data = await request.json()
        const { resellerId, items, notes, dueDate, paymentMethod, deliveryType, shippingAddress } = data

        // Calculate totals
        const subtotal = items.reduce((acc: number, item: any) =>
            acc + (item.unitPrice * item.quantity), 0
        )
        // Add tax logic here if needed
        const total = subtotal

        // Create wholesale order
        const order = await prisma.wholesaleOrder.create({
            data: {
                orderNumber: generateOrderNumber('WS'),
                resellerId,
                subtotal,
                total,
                orderStatus: 'pending',
                paymentStatus: 'unpaid',
                paymentMethod: paymentMethod || 'transfer',
                deliveryType: deliveryType || 'pickup',
                shippingAddress: shippingAddress || null,
                dueDate: dueDate ? new Date(dueDate) : null,
                notes,
                items: {
                    create: items.map((item: any) => ({
                        bookId: item.bookId,
                        quantityOrdered: item.quantity,
                        unitPrice: item.unitPrice,
                        totalPrice: item.unitPrice * item.quantity,
                    }))
                }
            }
        })

        // Reserve stock (optional - depending on workflow. Usually deducted on shipment)
        // For now, let's just create the order without moving stock yet.
        // Stock movement should happen when status changes to 'shipped' or 'delivered'.

        return NextResponse.json(order, { status: 201 })
    } catch (error) {
        console.error("Failed to create order:", error)
        return NextResponse.json({ error: "Failed to create order" }, { status: 500 })
    }
}
