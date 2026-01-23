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
import { Search, Receipt, Filter, ShoppingCart, Truck } from "lucide-react"
import { formatCurrency, formatDateTime } from "@/lib/utils"
import Link from "next/link"

export const dynamic = 'force-dynamic'

async function getTransactions() {
    const [retailOrders, wholesaleOrders] = await Promise.all([
        prisma.retailOrder.findMany({
            take: 50,
            orderBy: { createdAt: 'desc' },
            include: {
                items: { include: { book: true } },
                _count: { select: { items: true } }
            }
        }),
        prisma.wholesaleOrder.findMany({
            take: 50,
            orderBy: { createdAt: 'desc' },
            include: {
                reseller: true,
                _count: { select: { items: true } }
            }
        })
    ])

    // Combine and sort by date
    const combined = [
        ...retailOrders.map(o => ({ ...o, type: 'retail' as const })),
        ...wholesaleOrders.map(o => ({ ...o, type: 'wholesale' as const }))
    ].sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())

    return { retailOrders, wholesaleOrders, combined }
}

export default async function TransactionsPage() {
    const { retailOrders, wholesaleOrders, combined } = await getTransactions()

    const totalRetail = retailOrders.reduce((acc, o) => acc + Number(o.total), 0)
    const totalWholesale = wholesaleOrders.filter(o => o.paymentStatus === 'paid').reduce((acc, o) => acc + Number(o.total), 0)

    return (
        <div className="space-y-6">
            {/* Page Header */}
            <div>
                <h1 className="text-3xl font-bold bg-gradient-to-r from-slate-900 to-slate-700 bg-clip-text text-transparent dark:from-white dark:to-slate-300">
                    Transactions
                </h1>
                <p className="text-slate-500 mt-1">
                    View all retail and wholesale transactions.
                </p>
            </div>

            {/* Stats */}
            <div className="grid gap-4 md:grid-cols-4">
                <Card>
                    <CardHeader className="pb-2">
                        <CardTitle className="text-sm font-medium text-slate-600">Total Transactions</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">{combined.length}</div>
                    </CardContent>
                </Card>
                <Card>
                    <CardHeader className="pb-2">
                        <CardTitle className="text-sm font-medium text-slate-600">Retail Sales</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold text-indigo-600">{retailOrders.length}</div>
                        <p className="text-xs text-slate-500">{formatCurrency(totalRetail)}</p>
                    </CardContent>
                </Card>
                <Card>
                    <CardHeader className="pb-2">
                        <CardTitle className="text-sm font-medium text-slate-600">Wholesale Orders</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold text-purple-600">{wholesaleOrders.length}</div>
                        <p className="text-xs text-slate-500">{formatCurrency(totalWholesale)}</p>
                    </CardContent>
                </Card>
                <Card>
                    <CardHeader className="pb-2">
                        <CardTitle className="text-sm font-medium text-slate-600">Total Revenue</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold text-emerald-600">
                            {formatCurrency(totalRetail + totalWholesale)}
                        </div>
                    </CardContent>
                </Card>
            </div>

            {/* Search */}
            <Card>
                <CardContent className="pt-6">
                    <div className="flex gap-4">
                        <div className="relative flex-1">
                            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                            <Input placeholder="Search transactions..." className="pl-10" />
                        </div>
                        <Button variant="outline">
                            <Filter className="h-4 w-4 mr-2" />
                            Filter
                        </Button>
                    </div>
                </CardContent>
            </Card>

            {/* Transactions Table */}
            <Card>
                <CardContent className="pt-6">
                    {combined.length === 0 ? (
                        <div className="text-center py-12">
                            <Receipt className="h-16 w-16 mx-auto text-slate-300 mb-4" />
                            <h3 className="text-lg font-semibold text-slate-600">No transactions yet</h3>
                            <p className="text-slate-500">Transactions will appear here after sales.</p>
                        </div>
                    ) : (
                        <Table>
                            <TableHeader>
                                <TableRow>
                                    <TableHead>Type</TableHead>
                                    <TableHead>Order #</TableHead>
                                    <TableHead>Date</TableHead>
                                    <TableHead>Customer/Reseller</TableHead>
                                    <TableHead className="text-center">Items</TableHead>
                                    <TableHead className="text-right">Total</TableHead>
                                    <TableHead>Status</TableHead>
                                    <TableHead className="text-right">Actions</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {combined.slice(0, 30).map((tx) => (
                                    <TableRow key={tx.id}>
                                        <TableCell>
                                            <div className="flex items-center gap-2">
                                                {tx.type === 'retail' ? (
                                                    <div className="p-2 rounded-lg bg-indigo-100 dark:bg-indigo-900/30">
                                                        <ShoppingCart className="h-4 w-4 text-indigo-600" />
                                                    </div>
                                                ) : (
                                                    <div className="p-2 rounded-lg bg-purple-100 dark:bg-purple-900/30">
                                                        <Truck className="h-4 w-4 text-purple-600" />
                                                    </div>
                                                )}
                                                <span className="font-medium capitalize">{tx.type}</span>
                                            </div>
                                        </TableCell>
                                        <TableCell className="font-mono text-sm">
                                            #{tx.orderNumber.slice(-8)}
                                        </TableCell>
                                        <TableCell className="text-sm">{formatDateTime(tx.createdAt)}</TableCell>
                                        <TableCell>
                                            {tx.type === 'wholesale' ? (
                                                <span className="font-medium">{(tx as any).reseller?.name}</span>
                                            ) : (
                                                <span className="text-slate-500">Walk-in Customer</span>
                                            )}
                                        </TableCell>
                                        <TableCell className="text-center">{tx._count.items}</TableCell>
                                        <TableCell className="text-right font-semibold">
                                            {formatCurrency(Number(tx.total))}
                                        </TableCell>
                                        <TableCell>
                                            {tx.type === 'retail' ? (
                                                <Badge variant="success">Paid</Badge>
                                            ) : (
                                                <Badge variant={(tx as any).paymentStatus === 'paid' ? 'success' : 'warning'}>
                                                    {(tx as any).paymentStatus}
                                                </Badge>
                                            )}
                                        </TableCell>
                                        <TableCell className="text-right">
                                            <Link href={tx.type === 'retail' ? `/print/retail/${tx.id}` : `/print/wholesale/${tx.id}`} target="_blank">
                                                <Button variant="ghost" size="icon" title="View Receipt">
                                                    <Receipt className="h-4 w-4" />
                                                </Button>
                                            </Link>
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
