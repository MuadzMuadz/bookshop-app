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
import { Input } from "@/components/ui/input"
import { Search, ArrowLeft } from "lucide-react"
import { formatDateTime } from "@/lib/utils"
import { Badge } from "@/components/ui/badge"
import Link from "next/link"

interface Movement {
    id: string
    book: { title: string; isbn: string }
    movementType: 'in' | 'out' | 'adjustment'
    quantityChanged: number
    quantityAfter: number
    referenceType: string
    notes: string
    createdAt: string
}

export default function InventoryHistoryPage() {
    const [movements, setMovements] = useState<Movement[]>([])
    const [search, setSearch] = useState("")

    useEffect(() => {
        fetch("/api/inventory/history")
            .then(res => res.json())
            .then(setMovements)
            .catch(console.error)
    }, [])

    const filtered = movements.filter(m =>
        m.book.title.toLowerCase().includes(search.toLowerCase()) ||
        m.book.isbn.includes(search) ||
        m.notes?.toLowerCase().includes(search.toLowerCase())
    )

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
                        Inventory History
                    </h1>
                    <p className="text-slate-500 mt-1">
                        Track all stock movements and adjustments.
                    </p>
                </div>
            </div>

            <Card>
                <CardHeader>
                    <div className="relative max-w-md">
                        <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                        <Input
                            placeholder="Search history..."
                            className="pl-10"
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                        />
                    </div>
                </CardHeader>
                <CardContent>
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead>Date</TableHead>
                                <TableHead>Book</TableHead>
                                <TableHead>Type</TableHead>
                                <TableHead className="text-right">Change</TableHead>
                                <TableHead className="text-right">Balance</TableHead>
                                <TableHead>Reference</TableHead>
                                <TableHead>Notes</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {filtered.map((m) => (
                                <TableRow key={m.id}>
                                    <TableCell className="text-xs text-slate-500">
                                        {formatDateTime(m.createdAt)}
                                    </TableCell>
                                    <TableCell>
                                        <div>
                                            <p className="font-medium text-sm">{m.book.title}</p>
                                            <p className="text-xs text-slate-500">{m.book.isbn}</p>
                                        </div>
                                    </TableCell>
                                    <TableCell>
                                        <Badge variant={
                                            m.movementType === 'in' ? 'success' :
                                                m.movementType === 'out' ? 'destructive' : 'secondary'
                                        }>
                                            {m.movementType}
                                        </Badge>
                                    </TableCell>
                                    <TableCell className={`text-right font-bold ${m.quantityChanged > 0 ? 'text-emerald-600' : 'text-red-600'
                                        }`}>
                                        {m.quantityChanged > 0 ? '+' : ''}{m.quantityChanged}
                                    </TableCell>
                                    <TableCell className="text-right text-slate-500 from-mono text-sm">
                                        {m.quantityAfter}
                                    </TableCell>
                                    <TableCell className="capitalize text-sm">{m.referenceType.replace('_', ' ')}</TableCell>
                                    <TableCell className="text-sm text-slate-500 max-w-[200px] truncate" title={m.notes}>
                                        {m.notes || '-'}
                                    </TableCell>
                                </TableRow>
                            ))}
                            {filtered.length === 0 && (
                                <TableRow>
                                    <TableCell colSpan={7} className="text-center py-8 text-slate-500">
                                        No movements found
                                    </TableCell>
                                </TableRow>
                            )}
                        </TableBody>
                    </Table>
                </CardContent>
            </Card>
        </div>
    )
}
