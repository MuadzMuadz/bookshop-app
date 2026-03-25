export const dynamic = 'force-dynamic'

import { prisma } from "@/lib/prisma"
import { notFound } from "next/navigation"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { ArrowLeft, Package, TrendingUp, TrendingDown, RotateCcw } from "lucide-react"
import Link from "next/link"
import { formatCurrency, formatDateTime } from "@/lib/utils"

interface InventoryDetailPageProps {
    params: Promise<{
        id: string
    }>
}

async function getInventoryDetail(id: string) {
    const inventory = await prisma.inventory.findUnique({
        where: { id },
        include: {
            book: {
                include: {
                    stockMovements: {
                        orderBy: { createdAt: 'desc' },
                        take: 20
                    }
                }
            }
        }
    })
    return inventory
}

export default async function InventoryDetailPage({ params }: InventoryDetailPageProps) {
    const { id } = await params
    const inventory = await getInventoryDetail(id)

    if (!inventory) {
        notFound()
    }

    const movements = inventory.book.stockMovements

    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="flex items-center gap-4">
                <Link href="/dashboard/inventory">
                    <Button variant="ghost" size="icon">
                        <ArrowLeft className="h-5 w-5" />
                    </Button>
                </Link>
                <div className="flex-1">
                    <h1 className="text-3xl font-bold bg-gradient-to-r from-slate-900 to-slate-700 bg-clip-text text-transparent dark:from-white dark:to-slate-300">
                        {inventory.book.title}
                    </h1>
                    <p className="text-slate-500 mt-1">
                        ISBN: {inventory.book.isbn} • {inventory.book.author || 'Unknown Author'}
                    </p>
                </div>
            </div>

            {/* Stock Summary */}
            <div className="grid gap-4 md:grid-cols-4">
                <Card>
                    <CardHeader className="pb-2">
                        <CardTitle className="text-sm font-medium text-slate-600">Total Stock</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <div className="text-3xl font-bold">{inventory.totalQuantity}</div>
                    </CardContent>
                </Card>
                <Card>
                    <CardHeader className="pb-2">
                        <CardTitle className="text-sm font-medium text-slate-600">Reserved Wholesale</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <div className="text-3xl font-bold text-purple-600">{inventory.reservedWholesale}</div>
                    </CardContent>
                </Card>
                <Card>
                    <CardHeader className="pb-2">
                        <CardTitle className="text-sm font-medium text-slate-600">Reserved Retail</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <div className="text-3xl font-bold text-indigo-600">{inventory.reservedRetail}</div>
                    </CardContent>
                </Card>
                <Card>
                    <CardHeader className="pb-2">
                        <CardTitle className="text-sm font-medium text-slate-600">Available</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <div className="text-3xl font-bold text-emerald-600">
                            {inventory.totalQuantity - inventory.reservedWholesale - inventory.reservedRetail}
                        </div>
                    </CardContent>
                </Card>
            </div>

            {/* Stock Alerts */}
            <Card>
                <CardHeader>
                    <CardTitle>Stock Levels</CardTitle>
                </CardHeader>
                <CardContent>
                    <div className="flex items-center justify-between py-3 border-b">
                        <span className="text-slate-600">Minimum Stock Level</span>
                        <span className="font-semibold">{inventory.minStockLevel}</span>
                    </div>
                    <div className="flex items-center justify-between py-3 border-b">
                        <span className="text-slate-600">Maximum Stock Level</span>
                        <span className="font-semibold">{inventory.maxStockLevel}</span>
                    </div>
                    <div className="flex items-center justify-between py-3">
                        <span className="text-slate-600">Status</span>
                        {inventory.totalQuantity < inventory.minStockLevel ? (
                            <Badge variant="warning">Low Stock - Reorder Required</Badge>
                        ) : inventory.totalQuantity === 0 ? (
                            <Badge variant="destructive">Out of Stock</Badge>
                        ) : (
                            <Badge variant="success">Stock OK</Badge>
                        )}
                    </div>
                </CardContent>
            </Card>

            {/* Movement History */}
            <Card>
                <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                        <RotateCcw className="h-5 w-5" />
                        Recent Stock Movements
                    </CardTitle>
                </CardHeader>
                <CardContent>
                    {movements.length === 0 ? (
                        <div className="text-center py-8 text-slate-500">
                            <Package className="h-12 w-12 mx-auto mb-3 text-slate-300" />
                            <p>No stock movements recorded yet</p>
                        </div>
                    ) : (
                        <div className="space-y-3">
                            {movements.map((movement) => (
                                <div key={movement.id} className="flex items-center justify-between p-4 rounded-xl bg-slate-50 dark:bg-slate-900">
                                    <div className="flex items-center gap-4">
                                        <div className={`p-2 rounded-lg ${movement.quantityChanged > 0
                                            ? 'bg-emerald-100 dark:bg-emerald-900/30'
                                            : 'bg-red-100 dark:bg-red-900/30'
                                            }`}>
                                            {movement.quantityChanged > 0
                                                ? <TrendingUp className="h-4 w-4 text-emerald-600" />
                                                : <TrendingDown className="h-4 w-4 text-red-600" />
                                            }
                                        </div>
                                        <div>
                                            <p className="font-medium capitalize">{movement.movementType.replace('_', ' ')}</p>
                                            <p className="text-xs text-slate-500">{formatDateTime(movement.createdAt)}</p>
                                        </div>
                                    </div>
                                    <div className="text-right">
                                        <p className={`text-lg font-bold ${movement.quantityChanged > 0 ? 'text-emerald-600' : 'text-red-600'
                                            }`}>
                                            {movement.quantityChanged > 0 ? '+' : ''}{movement.quantityChanged}
                                        </p>
                                        <p className="text-xs text-slate-500">Balance: {movement.quantityAfter ?? '-'}</p>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </CardContent>
            </Card>

            {/* Actions */}
            <div className="flex gap-3">
                <Link href="/dashboard/inventory/stock-in">
                    <Button>
                        <TrendingUp className="h-4 w-4 mr-2" />
                        Stock In
                    </Button>
                </Link>
                <Link href="/dashboard/inventory/adjust">
                    <Button variant="outline">
                        <RotateCcw className="h-4 w-4 mr-2" />
                        Adjust Stock
                    </Button>
                </Link>
            </div>
        </div>
    )
}
