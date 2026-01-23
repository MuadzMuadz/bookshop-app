import { prisma } from "@/lib/prisma"
import { NextResponse } from "next/server"

export async function POST(request: Request) {
    try {
        const data = await request.json()
        const { items, notes } = data // items: [{ bookId, countedQty }]

        const result = await prisma.$transaction(async (tx) => {
            const adjustments = []

            for (const item of items) {
                const inventory = await tx.inventory.findUnique({ where: { bookId: item.bookId } })
                if (!inventory) continue

                const diff = item.countedQty - inventory.totalQuantity

                if (diff !== 0) {
                    // Update Inventory
                    await tx.inventory.update({
                        where: { bookId: item.bookId },
                        data: { totalQuantity: item.countedQty }
                    })

                    // Log Movement
                    const movement = await tx.stockMovement.create({
                        data: {
                            bookId: item.bookId,
                            movementType: 'adjustment',
                            quantityBefore: inventory.totalQuantity,
                            quantityAfter: item.countedQty,
                            quantityChanged: diff,
                            referenceType: 'opname',
                            notes: `Opname: ${notes || 'Regular Reconciliation'}`
                        }
                    })
                    adjustments.push(movement)
                }
            }

            return adjustments
        })

        return NextResponse.json({ success: true, adjustments: result.length })
    } catch (error) {
        console.error("Opname failed:", error)
        return NextResponse.json({ error: "Opname failed" }, { status: 500 })
    }
}
