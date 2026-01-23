import { prisma } from "@/lib/prisma"
import { NextResponse } from "next/server"

export async function GET() {
    try {
        const history = await prisma.stockMovement.findMany({
            include: {
                book: {
                    select: { title: true, isbn: true }
                }
            },
            orderBy: { createdAt: 'desc' },
            take: 100
        })
        return NextResponse.json(history)
    } catch (error) {
        return NextResponse.json({ error: "Failed to fetch history" }, { status: 500 })
    }
}
