import { prisma } from "@/lib/prisma"
import { NextResponse } from "next/server"

export async function GET() {
    try {
        const [retail, wholesale] = await Promise.all([
            prisma.retailOrder.findMany({
                orderBy: { createdAt: 'desc' },
                take: 50
            }),
            prisma.wholesaleOrder.findMany({
                orderBy: { createdAt: 'desc' },
                take: 50
            })
        ])

        const combined = [
            ...retail.map(r => ({
                id: r.id,
                orderNumber: r.orderNumber,
                createdAt: r.createdAt,
                type: 'retail',
                total: Number(r.total),
                status: 'paid' // Retail is always paid immediately in this POS logic
            })),
            ...wholesale.map(w => ({
                id: w.id,
                orderNumber: w.orderNumber,
                createdAt: w.createdAt,
                type: 'wholesale',
                total: Number(w.total),
                status: w.paymentStatus
            }))
        ].sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())

        return NextResponse.json(combined)
    } catch (error) {
        return NextResponse.json({ error: "Failed to fetch sales" }, { status: 500 })
    }
}
