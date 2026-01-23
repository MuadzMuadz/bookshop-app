import { prisma } from "@/lib/prisma"
import { NextResponse } from "next/server"

export async function POST(request: Request) {
    try {
        const data = await request.json()
        const { items, batchNumber, notes } = data

        // Process each item
        for (const item of items) {
            // Get current inventory
            const inventory = await prisma.inventory.findUnique({
                where: { bookId: item.bookId }
            })

            if (!inventory) {
                // Create inventory if doesn't exist
                await prisma.inventory.create({
                    data: {
                        bookId: item.bookId,
                        totalQuantity: item.quantity,
                        supplierBatchNumber: batchNumber || null,
                        lastRestockDate: new Date(),
                    }
                })
            } else {
                // Update existing inventory
                await prisma.inventory.update({
                    where: { bookId: item.bookId },
                    data: {
                        totalQuantity: { increment: item.quantity },
                        supplierBatchNumber: batchNumber || inventory.supplierBatchNumber,
                        lastRestockDate: new Date(),
                    }
                })
            }

            // Log stock movement
            const updatedInventory = await prisma.inventory.findUnique({
                where: { bookId: item.bookId }
            })

            await prisma.stockMovement.create({
                data: {
                    bookId: item.bookId,
                    movementType: 'supplier_received',
                    quantityBefore: (updatedInventory?.totalQuantity || 0) - item.quantity,
                    quantityAfter: updatedInventory?.totalQuantity || 0,
                    quantityChanged: item.quantity,
                    referenceType: 'supplier_order',
                    notes: notes || null,
                }
            })
        }

        return NextResponse.json({ success: true }, { status: 201 })
    } catch (error) {
        console.error("Stock in failed:", error)
        return NextResponse.json({ error: "Stock in failed" }, { status: 500 })
    }
}
