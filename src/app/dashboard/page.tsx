export const dynamic = 'force-dynamic'

import { prisma } from "@/lib/prisma"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import {
    Package,
    TrendingUp,
    ShoppingCart,
    AlertTriangle,
    DollarSign,
    Users,
    BookOpen,
    ArrowUpRight,
    ArrowDownRight
} from "lucide-react"
import { formatCurrency } from "@/lib/utils"
import { Overview } from "@/components/dashboard/overview"
import { CategoryDistribution } from "@/components/dashboard/category-distribution"

async function getDashboardStats() {
    const [
        totalBooks,
        totalInventory,
        lowStockCount,
        resellerCount,
        recentRetailOrders,
        recentWholesaleOrders,
    ] = await Promise.all([
        prisma.book.count(),
        prisma.inventory.aggregate({
            _sum: { totalQuantity: true }
        }),
        prisma.inventory.count({
            where: { totalQuantity: { lt: 10 } }
        }),
        prisma.reseller.count({ where: { isActive: true } }),
        prisma.retailOrder.findMany({
            take: 5,
            orderBy: { createdAt: 'desc' },
            include: { items: { include: { book: true } } }
        }),
        prisma.wholesaleOrder.findMany({
            take: 5,
            orderBy: { createdAt: 'desc' },
            include: { reseller: true }
        })
    ])

    return {
        totalBooks,
        totalStock: totalInventory._sum.totalQuantity || 0,
        lowStockCount,
        resellerCount,
        recentRetailOrders,
        recentWholesaleOrders,
    }
}

export default async function DashboardPage() {
    const stats = await getDashboardStats()

    return (
        <div className="space-y-6">
            {/* Page Header */}
            <div>
                <h1 className="text-3xl font-bold bg-gradient-to-r from-slate-900 to-slate-700 bg-clip-text text-transparent dark:from-white dark:to-slate-300">
                    Dashboard
                </h1>
                <p className="text-slate-500 mt-1">
                    Welcome back! Here&apos;s what&apos;s happening with your bookshop today.
                </p>
            </div>

            {/* Stats Cards */}
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
                <Card>
                    <CardHeader className="flex flex-row items-center justify-between pb-2">
                        <CardTitle className="text-sm font-medium text-slate-600 dark:text-slate-400">
                            Total Books
                        </CardTitle>
                        <div className="rounded-lg bg-indigo-100 p-2 dark:bg-indigo-900/30">
                            <BookOpen className="h-4 w-4 text-indigo-600 dark:text-indigo-400" />
                        </div>
                    </CardHeader>
                    <CardContent>
                        <div className="text-3xl font-bold">{stats.totalBooks}</div>
                        <p className="text-xs text-slate-500 flex items-center gap-1 mt-1">
                            <ArrowUpRight className="h-3 w-3 text-emerald-500" />
                            <span className="text-emerald-500 font-medium">+12%</span> from last month
                        </p>
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader className="flex flex-row items-center justify-between pb-2">
                        <CardTitle className="text-sm font-medium text-slate-600 dark:text-slate-400">
                            Total Stock
                        </CardTitle>
                        <div className="rounded-lg bg-emerald-100 p-2 dark:bg-emerald-900/30">
                            <Package className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
                        </div>
                    </CardHeader>
                    <CardContent>
                        <div className="text-3xl font-bold">{stats.totalStock.toLocaleString()}</div>
                        <p className="text-xs text-slate-500 flex items-center gap-1 mt-1">
                            <ArrowUpRight className="h-3 w-3 text-emerald-500" />
                            <span className="text-emerald-500 font-medium">+8%</span> from last month
                        </p>
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader className="flex flex-row items-center justify-between pb-2">
                        <CardTitle className="text-sm font-medium text-slate-600 dark:text-slate-400">
                            Active Resellers
                        </CardTitle>
                        <div className="rounded-lg bg-purple-100 p-2 dark:bg-purple-900/30">
                            <Users className="h-4 w-4 text-purple-600 dark:text-purple-400" />
                        </div>
                    </CardHeader>
                    <CardContent>
                        <div className="text-3xl font-bold">{stats.resellerCount}</div>
                        <p className="text-xs text-slate-500 flex items-center gap-1 mt-1">
                            <ArrowUpRight className="h-3 w-3 text-emerald-500" />
                            <span className="text-emerald-500 font-medium">+3</span> new this month
                        </p>
                    </CardContent>
                </Card>

                <Card className={stats.lowStockCount > 0 ? "border-amber-200 dark:border-amber-800" : ""}>
                    <CardHeader className="flex flex-row items-center justify-between pb-2">
                        <CardTitle className="text-sm font-medium text-slate-600 dark:text-slate-400">
                            Low Stock Alert
                        </CardTitle>
                        <div className="rounded-lg bg-amber-100 p-2 dark:bg-amber-900/30">
                            <AlertTriangle className="h-4 w-4 text-amber-600 dark:text-amber-400" />
                        </div>
                    </CardHeader>
                    <CardContent>
                        <div className="text-3xl font-bold text-amber-600">{stats.lowStockCount}</div>
                        <p className="text-xs text-slate-500 mt-1">
                            Items need restocking
                        </p>
                    </CardContent>
                </Card>
            </div>

            {/* Charts */}
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-7">
                <Card className="col-span-4">
                    <CardHeader>
                        <CardTitle>Overview</CardTitle>
                    </CardHeader>
                    <CardContent className="pl-2">
                        <Overview />
                    </CardContent>
                </Card>
                <Card className="col-span-3">
                    <CardHeader>
                        <CardTitle>Sales by Category</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <CategoryDistribution />
                    </CardContent>
                </Card>
            </div>

            {/* Recent Activity */}
            <div className="grid gap-6 lg:grid-cols-2">
                {/* Recent Retail Orders */}
                <Card>
                    <CardHeader>
                        <div className="flex items-center justify-between">
                            <CardTitle>Recent Retail Sales</CardTitle>
                            <Badge variant="secondary">Last 5</Badge>
                        </div>
                    </CardHeader>
                    <CardContent>
                        {stats.recentRetailOrders.length === 0 ? (
                            <div className="text-center py-8 text-slate-500">
                                <ShoppingCart className="h-12 w-12 mx-auto mb-3 text-slate-300" />
                                <p>No retail sales yet</p>
                            </div>
                        ) : (
                            <div className="space-y-4">
                                {stats.recentRetailOrders.map((order) => (
                                    <div key={order.id} className="flex items-center justify-between border-b border-slate-100 pb-3 last:border-0 dark:border-slate-800">
                                        <div>
                                            <p className="font-medium text-sm">#{order.orderNumber.slice(-8)}</p>
                                            <p className="text-xs text-slate-500">{order.items.length} items</p>
                                        </div>
                                        <div className="text-right">
                                            <p className="font-semibold text-sm">{formatCurrency(Number(order.total))}</p>
                                            <Badge variant="success" className="text-[10px]">Paid</Badge>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                    </CardContent>
                </Card>

                {/* Recent Wholesale Orders */}
                <Card>
                    <CardHeader>
                        <div className="flex items-center justify-between">
                            <CardTitle>Recent Wholesale Orders</CardTitle>
                            <Badge variant="secondary">Last 5</Badge>
                        </div>
                    </CardHeader>
                    <CardContent>
                        {stats.recentWholesaleOrders.length === 0 ? (
                            <div className="text-center py-8 text-slate-500">
                                <Package className="h-12 w-12 mx-auto mb-3 text-slate-300" />
                                <p>No wholesale orders yet</p>
                            </div>
                        ) : (
                            <div className="space-y-4">
                                {stats.recentWholesaleOrders.map((order) => (
                                    <div key={order.id} className="flex items-center justify-between border-b border-slate-100 pb-3 last:border-0 dark:border-slate-800">
                                        <div>
                                            <p className="font-medium text-sm">{order.reseller.name}</p>
                                            <p className="text-xs text-slate-500">#{order.orderNumber.slice(-8)}</p>
                                        </div>
                                        <div className="text-right">
                                            <p className="font-semibold text-sm">{formatCurrency(Number(order.total))}</p>
                                            <Badge
                                                variant={order.orderStatus === 'delivered' ? 'success' : order.orderStatus === 'pending' ? 'warning' : 'secondary'}
                                                className="text-[10px]"
                                            >
                                                {order.orderStatus}
                                            </Badge>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                    </CardContent>
                </Card>
            </div>
        </div>
    )
}
