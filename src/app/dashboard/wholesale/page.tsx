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
import { Plus, Search, Truck } from "lucide-react"
import { formatCurrency, formatDate } from "@/lib/utils"
import Link from "next/link"
import { OrderStatusUpdater } from "@/components/dashboard/order-status-updater"
import { getUserRole } from "@/lib/api-auth"
import { redirect } from "next/navigation"

async function getWholesaleOrders() {
    const orders = await prisma.wholesaleOrder.findMany({
        include: {
            reseller: true,
            items: { include: { book: true } },
            _count: { select: { items: true } }
        },
        orderBy: { createdAt: 'desc' }
    })
    return orders
}

const statusColors: Record<string, "default" | "secondary" | "success" | "warning" | "destructive"> = {
    pending: "warning",
    processing: "secondary",
    packed: "secondary",
    shipped: "default",
    delivered: "success",
    cancelled: "destructive",
}

const paymentColors: Record<string, "default" | "secondary" | "success" | "warning" | "destructive"> = {
    unpaid: "warning",
    partial: "secondary",
    paid: "success",
    overdue: "destructive",
}

export default async function WholesalePage() {
    // Check access - only owner and admin can access
    const role = await getUserRole()
    if (!['owner', 'admin'].includes(role)) {
        redirect('/dashboard')
    }

    const orders = await getWholesaleOrders()

    const pendingOrders = orders.filter(o => o.orderStatus === 'pending').length
    const totalRevenue = orders.filter(o => o.paymentStatus === 'paid').reduce((acc, o) => acc + Number(o.total), 0)

    return (
        <div className="space-y-6">
            {/* Page Header */}
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-3xl font-bold bg-gradient-to-r from-slate-900 to-slate-700 bg-clip-text text-transparent dark:from-white dark:to-slate-300">
                        Wholesale Orders
                    </h1>
                    <p className="text-slate-500 mt-1">
                        Manage B2B orders from resellers.
                    </p>
                </div>
                <Link href="/dashboard/wholesale/new">
                    <Button>
                        <Plus className="h-4 w-4 mr-2" />
                        New Order
                    </Button>
                </Link>
            </div>

            {/* Stats */}
            <div className="grid gap-4 md:grid-cols-4">
                <Card>
                    <CardHeader className="pb-2">
                        <CardTitle className="text-sm font-medium text-slate-600">Total Orders</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">{orders.length}</div>
                    </CardContent>
                </Card>
                <Card>
                    <CardHeader className="pb-2">
                        <CardTitle className="text-sm font-medium text-slate-600">Pending</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold text-amber-600">{pendingOrders}</div>
                    </CardContent>
                </Card>
                <Card>
                    <CardHeader className="pb-2">
                        <CardTitle className="text-sm font-medium text-slate-600">Delivered</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold text-emerald-600">
                            {orders.filter(o => o.orderStatus === 'delivered').length}
                        </div>
                    </CardContent>
                </Card>
                <Card>
                    <CardHeader className="pb-2">
                        <CardTitle className="text-sm font-medium text-slate-600">Revenue (Paid)</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">{formatCurrency(totalRevenue)}</div>
                    </CardContent>
                </Card>
            </div>

            {/* Search */}
            <Card>
                <CardContent className="pt-6">
                    <div className="relative max-w-md">
                        <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                        <Input placeholder="Search orders..." className="pl-10" />
                    </div>
                </CardContent>
            </Card>

            {/* Orders Table */}
            <Card>
                <CardContent className="pt-6">
                    {orders.length === 0 ? (
                        <div className="text-center py-12">
                            <Truck className="h-16 w-16 mx-auto text-slate-300 mb-4" />
                            <h3 className="text-lg font-semibold text-slate-600">No wholesale orders yet</h3>
                            <p className="text-slate-500 mb-4">Create your first wholesale order.</p>
                            <Link href="/dashboard/wholesale/new">
                                <Button>
                                    <Plus className="h-4 w-4 mr-2" />
                                    Create Order
                                </Button>
                            </Link>
                        </div>
                    ) : (
                        <Table>
                            <TableHeader>
                                <TableRow>
                                    <TableHead>Order #</TableHead>
                                    <TableHead>Reseller</TableHead>
                                    <TableHead>Date</TableHead>
                                    <TableHead className="text-center">Items</TableHead>
                                    <TableHead className="text-right">Total</TableHead>
                                    <TableHead>Order Status</TableHead>
                                    <TableHead>Payment</TableHead>
                                    <TableHead className="text-right">Actions</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {orders.map((order) => (
                                    <TableRow key={order.id}>
                                        <TableCell className="font-mono text-sm">
                                            #{order.orderNumber.slice(-8)}
                                        </TableCell>
                                        <TableCell>
                                            <div>
                                                <p className="font-medium">{order.reseller.name}</p>
                                                <p className="text-xs text-slate-500">{order.reseller.tier}</p>
                                            </div>
                                        </TableCell>
                                        <TableCell className="text-sm">{formatDate(order.orderDate)}</TableCell>
                                        <TableCell className="text-center">{order._count.items}</TableCell>
                                        <TableCell className="text-right font-semibold">
                                            {formatCurrency(Number(order.total))}
                                        </TableCell>
                                        <TableCell>
                                            <OrderStatusUpdater
                                                orderId={order.id}
                                                currentStatus={order.orderStatus}
                                            />
                                        </TableCell>
                                        <TableCell>
                                            <Badge variant={paymentColors[order.paymentStatus]}>
                                                {order.paymentStatus}
                                            </Badge>
                                        </TableCell>
                                        <TableCell className="text-right">
                                            <Button variant="ghost" size="sm">View</Button>
                                        </TableCell>
                                    </TableRow>
                                ))}
                            </TableBody>
                        </Table>
                    )}
                </CardContent>
            </Card>
        </div>
    )
}
