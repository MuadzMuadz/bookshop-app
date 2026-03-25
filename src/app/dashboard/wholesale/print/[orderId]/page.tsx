export const dynamic = 'force-dynamic'

import { prisma } from "@/lib/prisma"
import { notFound } from "next/navigation"
import { InvoiceView } from "@/components/dashboard/invoice-view"

interface InvoicePageProps {
    params: Promise<{
        orderId: string
    }>
}

async function getOrder(id: string) {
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

export default async function InvoicePage({ params }: InvoicePageProps) {
    const { orderId } = await params

    const order = await getOrder(orderId)

    if (!order) {
        notFound()
    }

    return <InvoiceView order={order} />
}
