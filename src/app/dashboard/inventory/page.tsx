export const dynamic = 'force-dynamic'

import { prisma } from "@/lib/prisma"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/components/ui/table"
import { Plus, Search, Filter, Download, Package, AlertTriangle } from "lucide-react"
import { formatCurrency } from "@/lib/utils"
import Link from "next/link"

async function getInventory() {
    const inventory = await prisma.inventory.findMany({
        include: {
            book: true
        },
        orderBy: { totalQuantity: 'asc' }
    })
    return inventory
}

export default async function InventoryPage() {
    const inventory = await getInventory()

    const totalItems = inventory.reduce((acc, item) => acc + item.totalQuantity, 0)
    const lowStockItems = inventory.filter(item => item.totalQuantity < item.minStockLevel)

    return (
        <div className="space-y-6">
            {/* Page Header */}
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-3xl font-bold bg-gradient-to-r from-slate-900 to-slate-700 bg-clip-text text-transparent dark:from-white dark:to-slate-300">
                        Inventory
                    </h1>
                    <p className="text-slate-500 mt-1">
                        Manage your stock levels and track inventory movements.
                    </p>
                </div>
                <div className="flex gap-3">
                    <Button variant="outline">
                        <Download className="h-4 w-4 mr-2" />
                        Export
                    </Button>
                    <Link href="/dashboard/inventory/stock-in">
                        <Button>
                            <Plus className="h-4 w-4 mr-2" />
                            Stock In
                        </Button>
                    </Link>
                </div>
            </div>

            {/* Stats Cards */}
            <div className="grid gap-4 md:grid-cols-3">
                <Card>
                    <CardHeader className="flex flex-row items-center justify-between pb-2">
                        <CardTitle className="text-sm font-medium text-slate-600">Total Stock</CardTitle>
                        <Package className="h-4 w-4 text-slate-400" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">{totalItems.toLocaleString()}</div>
                        <p className="text-xs text-slate-500">units across all books</p>
                    </CardContent>
                </Card>
                <Card>
                    <CardHeader className="flex flex-row items-center justify-between pb-2">
                        <CardTitle className="text-sm font-medium text-slate-600">Total SKUs</CardTitle>
                        <Package className="h-4 w-4 text-slate-400" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">{inventory.length}</div>
                        <p className="text-xs text-slate-500">unique books in inventory</p>
                    </CardContent>
                </Card>
                <Card className={lowStockItems.length > 0 ? "border-amber-200" : ""}>
                    <CardHeader className="flex flex-row items-center justify-between pb-2">
                        <CardTitle className="text-sm font-medium text-slate-600">Low Stock</CardTitle>
                        <AlertTriangle className="h-4 w-4 text-amber-500" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold text-amber-600">{lowStockItems.length}</div>
                        <p className="text-xs text-slate-500">items need restocking</p>
                    </CardContent>
                </Card>
            </div>

            {/* Search and Filter */}
            <Card>
                <CardContent className="pt-6">
                    <div className="flex gap-4">
                        <div className="relative flex-1">
                            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                            <Input placeholder="Search by title, ISBN, or author..." className="pl-10" />
                        </div>
                        <Button variant="outline">
                            <Filter className="h-4 w-4 mr-2" />
                            Filter
                        </Button>
                    </div>
                </CardContent>
            </Card>

            {/* Inventory Table */}
            <Card>
                <CardContent className="pt-6">
                    {inventory.length === 0 ? (
                        <div className="text-center py-12">
                            <Package className="h-16 w-16 mx-auto text-slate-300 mb-4" />
                            <h3 className="text-lg font-semibold text-slate-600">No inventory yet</h3>
                            <p className="text-slate-500 mb-4">Start by adding books and receiving stock.</p>
                            <Link href="/dashboard/books/new">
                                <Button>
                                    <Plus className="h-4 w-4 mr-2" />
                                    Add First Book
                                </Button>
                            </Link>
                        </div>
                    ) : (
                        <Table>
                            <TableHeader>
                                <TableRow>
                                    <TableHead>Book</TableHead>
                                    <TableHead>ISBN</TableHead>
                                    <TableHead className="text-center">Total Qty</TableHead>
                                    <TableHead className="text-center">Wholesale</TableHead>
                                    <TableHead className="text-center">Retail</TableHead>
                                    <TableHead className="text-center">Available</TableHead>
                                    <TableHead>Status</TableHead>
                                    <TableHead className="text-right">Actions</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {inventory.map((item) => {
                                    const available = item.totalQuantity - item.reservedWholesale - item.reservedRetail
                                    const isLowStock = item.totalQuantity < item.minStockLevel

                                    return (
                                        <TableRow key={item.id}>
                                            <TableCell>
                                                <div>
                                                    <p className="font-medium">{item.book.title}</p>
                                                    <p className="text-xs text-slate-500">{item.book.author || '-'}</p>
                                                </div>
                                            </TableCell>
                                            <TableCell className="font-mono text-sm">{item.book.isbn}</TableCell>
                                            <TableCell className="text-center font-semibold">{item.totalQuantity}</TableCell>
                                            <TableCell className="text-center text-purple-600">{item.reservedWholesale}</TableCell>
                                            <TableCell className="text-center text-indigo-600">{item.reservedRetail}</TableCell>
                                            <TableCell className="text-center font-semibold text-emerald-600">{available}</TableCell>
                                            <TableCell>
                                                {isLowStock ? (
                                                    <Badge variant="warning">Low Stock</Badge>
                                                ) : item.totalQuantity === 0 ? (
                                                    <Badge variant="destructive">Out of Stock</Badge>
                                                ) : (
                                                    <Badge variant="success">In Stock</Badge>
                                                )}
                                            </TableCell>
                                            <TableCell className="text-right">
                                                <Link href={`/dashboard/inventory/${item.id}`}>
                                                    <Button variant="ghost" size="sm">View Details</Button>
                                                </Link>
                                            </TableCell>
                                        </TableRow>
                                    )
                                })}
                            </TableBody>
                        </Table>
                    )}
                </CardContent>
            </Card>
        </div>
    )
}
