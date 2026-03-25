export const dynamic = 'force-dynamic'

import { prisma } from "@/lib/prisma"
import { notFound } from "next/navigation"
import { ThermalReceiptView } from "@/components/dashboard/receipt-view"

interface ReceiptPageProps {
    params: Promise<{
        orderId: string
    }>
}

async function getOrder(id: string) {
    const order = await prisma.retailOrder.findUnique({
        where: { id },
        include: {
            items: {
                include: {
                    book: true
                }
            }
        }
    })
    return order
}

export default async function ReceiptPage({ params }: ReceiptPageProps) {
    const { orderId } = await params
    const order = await getOrder(orderId)

    if (!order) {
        notFound()
    }

    // Convert Decimal objects to plain numbers for client component
    const serializedOrder = {
        ...order,
        subtotal: Number(order.subtotal),
        total: Number(order.total),
        discountAmount: Number(order.discountAmount),
        tax: Number(order.tax),
        amountPaid: Number(order.amountPaid),
        changeAmount: Number(order.changeAmount),
        items: order.items.map(item => ({
            ...item,
            unitPrice: Number(item.unitPrice),
            totalPrice: Number(item.totalPrice),
            book: {
                ...item.book,
                costFromPublisher: Number(item.book.costFromPublisher),
                retailPrice: Number(item.book.retailPrice),
                wholesalePrice: Number(item.book.wholesalePrice),
            }
        }))
    }

    return <ThermalReceiptView order={serializedOrder} />
}
