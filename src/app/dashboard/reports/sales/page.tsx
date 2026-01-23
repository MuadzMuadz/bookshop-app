"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/components/ui/table"
import { formatCurrency, formatDateTime } from "@/lib/utils"
import { Badge } from "@/components/ui/badge"
import { ArrowLeft } from "lucide-react"
import Link from "next/link"

interface SaleItem {
    id: string
    orderNumber: string
    createdAt: string
    type: 'retail' | 'wholesale'
    total: number
    status: string
}

export default function SalesReportPage() {
    const [sales, setSales] = useState<SaleItem[]>([])

    useEffect(() => {
        fetch("/api/reports/sales")
            .then(res => res.json())
            .then(setSales)
            .catch(console.error)
    }, [])

    const totalRevenue = sales.reduce((acc, s) => acc + s.total, 0)

    return (
        <div className="space-y-6">
            <div className="flex items-center gap-4">
                <Link href="/dashboard/reports">
                    <Button variant="ghost" size="icon">
                        <ArrowLeft className="h-5 w-5" />
                    </Button>
                </Link>
                <div>
                    <h1 className="text-3xl font-bold bg-gradient-to-r from-slate-900 to-slate-700 bg-clip-text text-transparent dark:from-white dark:to-slate-300">
                        Sales Report
                    </h1>
                    <p className="text-slate-500 mt-1">
                        Detailed breakdown of all retail and wholesale transactions.
                    </p>
                </div>
            </div>

            <div className="grid gap-4 md:grid-cols-3">
                <Card className="bg-indigo-50 border-indigo-100 dark:bg-indigo-950/30 dark:border-indigo-900">
                    <CardHeader className="pb-2">
                        <CardTitle className="text-sm font-medium text-indigo-800 dark:text-indigo-300">Total Revenue</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold text-indigo-700 dark:text-indigo-400">
                            {formatCurrency(totalRevenue)}
                        </div>
                    </CardContent>
                </Card>
                <Card>
                    <CardHeader className="pb-2">
                        <CardTitle className="text-sm font-medium text-slate-600">Transactions</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">{sales.length}</div>
                    </CardContent>
                </Card>
            </div>

            <Card>
                <CardContent className="pt-6">
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead>Date</TableHead>
                                <TableHead>Order #</TableHead>
                                <TableHead>Type</TableHead>
                                <TableHead>Status</TableHead>
                                <TableHead className="text-right">Amount</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {sales.map((sale) => (
                                <TableRow key={sale.id}>
                                    <TableCell>{formatDateTime(sale.createdAt)}</TableCell>
                                    <TableCell className="font-mono text-sm">#{sale.orderNumber.slice(-8)}</TableCell>
                                    <TableCell>
                                        <Badge variant={sale.type === 'wholesale' ? 'secondary' : 'default'} className="capitalize">
                                            {sale.type}
                                        </Badge>
                                    </TableCell>
                                    <TableCell>
                                        <span className="capitalize text-sm text-slate-600">{sale.status}</span>
                                    </TableCell>
                                    <TableCell className="text-right font-bold">
                                        {formatCurrency(sale.total)}
                                    </TableCell>
                                </TableRow>
                            ))}
                        </TableBody>
                    </Table>
                </CardContent>
            </Card>
        </div>
    )
}
