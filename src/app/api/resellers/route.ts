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

        const reseller = await prisma.reseller.update({
            where: { id },
            data: {
                name: updateData.name,
                contactPerson: updateData.contactPerson,
                phone: updateData.phone,
                email: updateData.email,
                address: updateData.address,
                tier: updateData.tier,
                creditLimit: updateData.creditLimit,
            }
        })

        return NextResponse.json(reseller)
    } catch (error) {
        console.error("Failed to update reseller:", error)
        return NextResponse.json({ error: "Failed to update reseller" }, { status: 500 })
    }
}

export async function GET() {
    try {
        const resellers = await prisma.reseller.findMany({
            orderBy: { name: 'asc' }
        })
        return NextResponse.json(resellers)
    } catch (error) {
        console.error("Failed to fetch resellers:", error)
        return NextResponse.json({ error: "Failed to fetch resellers" }, { status: 500 })
    }
}

export async function POST(request: Request) {
    // Protect API: Owner and Admin can create
    const authError = await requireRole(['owner', 'admin'])
    if (authError) return authError

    try {
        const data = await request.json()

        const reseller = await prisma.reseller.create({
            data: {
                name: data.name,
                contactPerson: data.contactPerson,
                phone: data.phone,
                email: data.email,
                address: data.address,
                tier: data.tier || 'bronze',
                creditLimit: parseFloat(data.creditLimit) || 0,
                creditTermDays: parseInt(data.creditTermDays) || 0,
                isActive: true,
            }
        })

        return NextResponse.json(reseller, { status: 201 })
    } catch (error) {
        console.error("Failed to create reseller:", error)
        return NextResponse.json({ error: "Failed to create reseller" }, { status: 500 })
    }
}
