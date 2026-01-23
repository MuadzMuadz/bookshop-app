import { prisma } from "@/lib/prisma"
import { NextResponse } from "next/server"

export async function PATCH(
    request: Request,
    props: { params: Promise<{ orderId: string }> }
) {
    const params = await props.params;
    const { orderId } = params;

    try {
        const { status } = await request.json()

        // Get current order
        const order = await prisma.wholesaleOrder.findUnique({
            where: { id: orderId },
            include: { items: true }
        })

        if (!order) {
            return NextResponse.json({ error: "Order not found" }, { status: 404 })
        }

        // Wrap in transaction
        const result = await prisma.$transaction(async (tx) => {
            // Update order status
            const updatedOrder = await tx.wholesaleOrder.update({
                where: { id: orderId },
                data: { orderStatus: status }
            })

            // If status changes to 'shipped', deduct inventory
            if (status === 'shipped' && order.orderStatus !== 'shipped' && order.orderStatus !== 'delivered') {
                for (const item of order.items) {
                    // Update inventory
                    await tx.inventory.update({
                        where: { bookId: item.bookId },
                        data: {
                            totalQuantity: { decrement: item.quantityOrdered }
                        }
                    })

                    // Log stock movement
                    await tx.stockMovement.create({
                        data: {
                            bookId: item.bookId,
                            movementType: 'out',
                            quantityChanged: -item.quantityOrdered,
                            quantityBefore: 0,
                            quantityAfter: 0,
                            referenceType: 'wholesale_order',
                            referenceId: order.id,
                            notes: `Order #${order.orderNumber} shipped`
                        }
                    })

                    // Update shipped quantity
                    await tx.wholesaleOrderItem.update({
                        where: { id: item.id },
                        data: { quantityShipped: item.quantityOrdered }
                    })
                }
            }

            return updatedOrder
        })

        return NextResponse.json(result)
    } catch (error) {
        console.error("Failed to update order:", error)
        return NextResponse.json({ error: "Failed to update order" }, { status: 500 })
    }
}
