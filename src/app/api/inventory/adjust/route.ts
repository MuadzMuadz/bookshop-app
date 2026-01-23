import { prisma } from "@/lib/prisma"
import { NextResponse } from "next/server"

export async function POST(request: Request) {
    try {
        const data = await request.json()
        const { bookId, type, quantity, notes } = data

        // Determine multiplier (add or remove stock)
        const multiplier = type === 'correction_add' ? 1 : -1
        const qtyChange = quantity * multiplier

        // Get current inventory
        const inventory = await prisma.inventory.findUnique({
            where: { bookId }
        })

        if (!inventory) {
            return NextResponse.json({ error: "Inventory not found" }, { status: 404 })
        }

        // Update inventory
        const updated = await prisma.inventory.update({
            where: { bookId },
            data: {
                totalQuantity: { increment: qtyChange }
            }
        })

        // Log movement
        await prisma.stockMovement.create({
            data: {
                bookId,
                movementType: 'adjustment',
                quantityBefore: inventory.totalQuantity,
                quantityAfter: updated.totalQuantity,
                quantityChanged: qtyChange,
                referenceType: 'adjustment',
                notes: `${type}: ${notes}`,
            }
        })

        return NextResponse.json(updated)
    } catch (error) {
        console.error("Adjustment failed:", error)
        return NextResponse.json({ error: "Adjustment failed" }, { status: 500 })
    }
}
