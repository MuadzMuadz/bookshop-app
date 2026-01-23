import { prisma } from "@/lib/prisma"
import { notFound } from "next/navigation"
import WholesaleInvoiceClient from "@/components/dashboard/wholesale-invoice-client"

interface WholesaleReceiptPageProps {
    params: Promise<{
        orderId: string
    }>
}

async function getWholesaleOrder(id: string) {
    const order = await prisma.wholesaleOrder.findUnique({
        where: { id },
        include: {
            reseller: true,
            items: {
                include: {
                    book: true
                }
            }
        }
    })
    return order
}

export default async function WholesaleReceiptPage({ params }: WholesaleReceiptPageProps) {
    const { orderId } = await params
    const order = await getWholesaleOrder(orderId)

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
        reseller: {
            ...order.reseller,
            creditLimit: Number(order.reseller.creditLimit),
            currentDebt: Number(order.reseller.currentDebt),
            totalPurchased: Number(order.reseller.totalPurchased),
        },
        items: order.items.map(item => ({
            ...item,
            unitPrice: Number(item.unitPrice),
            totalPrice: Number(item.totalPrice),
            discountPercentage: Number(item.discountPercentage),
            book: {
                ...item.book,
                costFromPublisher: Number(item.book.costFromPublisher),
                retailPrice: Number(item.book.retailPrice),
                wholesalePrice: Number(item.book.wholesalePrice),
            }
        }))
    }

    return <WholesaleInvoiceClient order={serializedOrder} />
}
