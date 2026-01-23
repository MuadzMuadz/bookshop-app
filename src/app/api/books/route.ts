import { prisma } from "@/lib/prisma"
import { NextResponse } from "next/server"
import { requireRole } from "@/lib/api-auth"

export async function PUT(request: Request) {
    // Protect API: Owner and Admin can update
    const authError = await requireRole(['owner', 'admin'])
    if (authError) return authError

    try {
        const data = await request.json()
        const { id, ...updateData } = data

        if (!id) return NextResponse.json({ error: "ID required" }, { status: 400 })

        const book = await prisma.book.update({
            where: { id },
            data: {
                isbn: updateData.isbn,
                title: updateData.title,
                author: updateData.author,
                category: updateData.category,
                costFromPublisher: updateData.costFromPublisher,
                retailPrice: updateData.retailPrice,
                wholesalePrice: updateData.wholesalePrice,
                description: updateData.description,
            }
        })

        return NextResponse.json(book)
    } catch (error) {
        console.error("Failed to update book:", error)
        return NextResponse.json({ error: "Failed to update book" }, { status: 500 })
    }
}

export async function DELETE(request: Request) {
    // Protect API: ONLY Owner can delete
    const authError = await requireRole(['owner'])
    if (authError) return authError

    const { searchParams } = new URL(request.url)
    const id = searchParams.get('id')

    if (!id) {
        return NextResponse.json({ error: "Book ID required" }, { status: 400 })
    }

    try {
        await prisma.book.delete({
            where: { id }
        })
        return NextResponse.json({ success: true })
    } catch (error) {
        console.error("Failed to delete book:", error)
        return NextResponse.json({ error: "Failed to delete book" }, { status: 500 })
    }
}

// ... existing GET and POST ...
export async function GET() {
    try {
        const books = await prisma.book.findMany({
            include: {
                publisher: true,
                inventory: true,
            },
            orderBy: { createdAt: 'desc' }
        })
        return NextResponse.json(books)
    } catch (error) {
        console.error("Failed to fetch books:", error)
        return NextResponse.json({ error: "Failed to fetch books" }, { status: 500 })
    }
}

export async function POST(request: Request) {
    // Protect API: Owner and Admin can create
    const authError = await requireRole(['owner', 'admin'])
    if (authError) return authError

    try {
        const data = await request.json()

        // Create book
        const book = await prisma.book.create({
            data: {
                isbn: data.isbn,
                title: data.title,
                author: data.author || null,
                category: data.category || null,
                costFromPublisher: data.costFromPublisher,
                retailPrice: data.retailPrice,
                wholesalePrice: data.wholesalePrice,
                description: data.description || null,
                publisherId: data.publisherId || null,
            }
        })

        // Create inventory record for the book
        await prisma.inventory.create({
            data: {
                bookId: book.id,
                totalQuantity: 0,
                reservedWholesale: 0,
                reservedRetail: 0,
                minStockLevel: 10,
                maxStockLevel: 1000,
            }
        })

        return NextResponse.json(book, { status: 201 })
    } catch (error) {
        console.error("Failed to create book:", error)
        return NextResponse.json({ error: "Failed to create book" }, { status: 500 })
    }
}
