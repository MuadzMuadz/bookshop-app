export const dynamic = 'force-dynamic'

import { prisma } from "@/lib/prisma"
import Link from "next/link"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
    BarChart3,
    TrendingUp,
    Package,
    ShoppingCart,
    DollarSign,
    Calendar,
    ArrowLeft
} from "lucide-react"
import { formatCurrency } from "@/lib/utils"

async function getReportData() {
    const [
        totalBooks,
        totalInventory,
        retailOrders,
        wholesaleOrders,
        resellers,
        stockMovements
    ] = await Promise.all([
        prisma.book.count(),
        prisma.inventory.aggregate({ _sum: { totalQuantity: true } }),
        prisma.retailOrder.findMany({
            orderBy: { createdAt: 'desc' }
        }),
        prisma.wholesaleOrder.findMany({
            orderBy: { createdAt: 'desc' }
        }),
        prisma.reseller.count({ where: { isActive: true } }),
        prisma.stockMovement.count()
    ])

    // Calculate totals
    const totalRetailSales = retailOrders.reduce((acc, o) => acc + Number(o.total), 0)
    const totalWholesaleSales = wholesaleOrders
        .filter(o => o.paymentStatus === 'paid')
        .reduce((acc, o) => acc + Number(o.total), 0)

    // Get today's sales
    const today = new Date()
    today.setHours(0, 0, 0, 0)

    const todayRetail = retailOrders
        .filter(o => new Date(o.createdAt) >= today)
        .reduce((acc, o) => acc + Number(o.total), 0)

    const todayWholesale = wholesaleOrders
        .filter(o => new Date(o.createdAt) >= today && o.paymentStatus === 'paid')
        .reduce((acc, o) => acc + Number(o.total), 0)

    return {
        totalBooks,
        totalStock: totalInventory._sum.totalQuantity || 0,
        retailOrderCount: retailOrders.length,
        wholesaleOrderCount: wholesaleOrders.length,
        totalRetailSales,
        totalWholesaleSales,
        todayRetail,
        todayWholesale,
        resellers,
        stockMovements
    }
}

export default async function ReportsPage() {
    const data = await getReportData()

    return (
        <div className="space-y-6">
            {/* Page Header */}
            <div className="flex items-center gap-4">
                <Link href="/dashboard">
                    <Button variant="ghost" size="icon">
                        <BarChart3 className="h-5 w-5" />
                    </Button>
                </Link>
                <div>
                    <h1 className="text-3xl font-bold bg-gradient-to-r from-slate-900 to-slate-700 bg-clip-text text-transparent dark:from-white dark:to-slate-300">
                        Reports & Analytics
                    </h1>
                    <p className="text-slate-500 mt-1">
                        Overview of your business performance.
                    </p>
                </div>
            </div>

            {/* Today's Summary */}
            <Card className="bg-gradient-to-r from-indigo-600 to-purple-600 text-white border-0">
                <CardHeader>
                    <CardTitle className="flex items-center gap-2 text-white">
                        <Calendar className="h-5 w-5" />
                        Today&apos;s Summary
                    </CardTitle>
                </CardHeader>
                <CardContent>
                    <div className="grid gap-4 md:grid-cols-3">
                        <div>
                            <p className="text-indigo-200 text-sm">Retail Sales</p>
                            <p className="text-3xl font-bold">{formatCurrency(data.todayRetail)}</p>
                        </div>
                        <div>
                            <p className="text-indigo-200 text-sm">Wholesale Sales</p>
                            <p className="text-3xl font-bold">{formatCurrency(data.todayWholesale)}</p>
                        </div>
                        <div>
                            <p className="text-indigo-200 text-sm">Total Today</p>
                            <p className="text-3xl font-bold">{formatCurrency(data.todayRetail + data.todayWholesale)}</p>
                        </div>
                    </div>
                </CardContent>
            </Card>

            {/* Key Metrics */}
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
                <Card>
                    <CardHeader className="flex flex-row items-center justify-between pb-2">
                        <CardTitle className="text-sm font-medium text-slate-600">Total Revenue</CardTitle>
                        <DollarSign className="h-4 w-4 text-emerald-500" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">
                            {formatCurrency(data.totalRetailSales + data.totalWholesaleSales)}
                        </div>
                        <p className="text-xs text-slate-500">All time</p>
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader className="flex flex-row items-center justify-between pb-2">
                        <CardTitle className="text-sm font-medium text-slate-600">Retail Revenue</CardTitle>
                        <ShoppingCart className="h-4 w-4 text-indigo-500" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">{formatCurrency(data.totalRetailSales)}</div>
                        <p className="text-xs text-slate-500">{data.retailOrderCount} transactions</p>
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader className="flex flex-row items-center justify-between pb-2">
                        <CardTitle className="text-sm font-medium text-slate-600">Wholesale Revenue</CardTitle>
                        <TrendingUp className="h-4 w-4 text-purple-500" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">{formatCurrency(data.totalWholesaleSales)}</div>
                        <p className="text-xs text-slate-500">{data.wholesaleOrderCount} orders</p>
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader className="flex flex-row items-center justify-between pb-2">
                        <CardTitle className="text-sm font-medium text-slate-600">Total Stock</CardTitle>
                        <Package className="h-4 w-4 text-amber-500" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">{data.totalStock.toLocaleString()}</div>
                        <p className="text-xs text-slate-500">{data.totalBooks} unique books</p>
                    </CardContent>
                </Card>
            </div>

            {/* Additional Stats */}
            <div className="grid gap-6 lg:grid-cols-2">
                <Card>
                    <CardHeader>
                        <CardTitle>Business Overview</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        <div className="flex items-center justify-between py-3 border-b">
                            <span className="text-slate-600">Total Books in Catalog</span>
                            <span className="font-bold">{data.totalBooks}</span>
                        </div>
                        <div className="flex items-center justify-between py-3 border-b">
                            <span className="text-slate-600">Total Inventory Units</span>
                            <span className="font-bold">{data.totalStock.toLocaleString()}</span>
                        </div>
                        <div className="flex items-center justify-between py-3 border-b">
                            <span className="text-slate-600">Active Resellers</span>
                            <span className="font-bold">{data.resellers}</span>
                        </div>
                        <div className="flex items-center justify-between py-3 border-b">
                            <span className="text-slate-600">Stock Movements Logged</span>
                            <span className="font-bold">{data.stockMovements}</span>
                        </div>
                        <div className="flex items-center justify-between py-3">
                            <span className="text-slate-600">Total Transactions</span>
                            <span className="font-bold">{data.retailOrderCount + data.wholesaleOrderCount}</span>
                        </div>
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader>
                        <CardTitle>Quick Actions</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-3">
                        <Link href="/dashboard/reports/sales" className="block p-4 rounded-xl bg-slate-50 dark:bg-slate-900 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer border border-transparent hover:border-slate-200 dark:hover:border-slate-700">
                            <p className="font-medium">📊 Sales Report</p>
                            <p className="text-sm text-slate-500">Daily, weekly, and monthly sales breakdown</p>
                        </Link>
                        <Link href="/dashboard/reports/inventory" className="block p-4 rounded-xl bg-slate-50 dark:bg-slate-900 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer border border-transparent hover:border-slate-200 dark:hover:border-slate-700">
                            <p className="font-medium">📦 Inventory Report</p>
                            <p className="text-sm text-slate-500">Stock levels, movements, and variance</p>
                        </Link>
                        <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-900 opacity-60">
                            <p className="font-medium">👥 Reseller Report</p>
                            <p className="text-sm text-slate-500">Performance and outstanding payments</p>
                            <Badge variant="secondary" className="mt-2">Coming Soon</Badge>
                        </div>
                    </CardContent>
                </Card>
            </div>
        </div>
    )
}
