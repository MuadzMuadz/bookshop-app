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
import { Plus, Search, Users, Crown, Edit } from "lucide-react"
import { formatCurrency } from "@/lib/utils"
import Link from "next/link"

async function getResellers() {
    const resellers = await prisma.reseller.findMany({
        include: {
            _count: { select: { orders: true } }
        },
        orderBy: { createdAt: 'desc' }
    })
    return resellers
}

const tierColors: Record<string, string> = {
    bronze: "bg-amber-100 text-amber-800",
    silver: "bg-slate-100 text-slate-800",
    gold: "bg-yellow-100 text-yellow-800",
    platinum: "bg-purple-100 text-purple-800",
}

export default async function ResellersPage() {
    const resellers = await getResellers()

    return (
        <div className="space-y-6">
            {/* Page Header */}
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-3xl font-bold bg-gradient-to-r from-slate-900 to-slate-700 bg-clip-text text-transparent dark:from-white dark:to-slate-300">
                        Resellers
                    </h1>
                    <p className="text-slate-500 mt-1">
                        Manage your B2B reseller partners.
                    </p>
                </div>
                <Link href="/dashboard/resellers/new">
                    <Button>
                        <Plus className="h-4 w-4 mr-2" />
                        Add Reseller
                    </Button>
                </Link>
            </div>

            {/* Stats */}
            <div className="grid gap-4 md:grid-cols-4">
                <Card>
                    <CardHeader className="pb-2">
                        <CardTitle className="text-sm font-medium text-slate-600">Total Resellers</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">{resellers.length}</div>
                    </CardContent>
                </Card>
                <Card>
                    <CardHeader className="pb-2">
                        <CardTitle className="text-sm font-medium text-slate-600">Active</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold text-emerald-600">
                            {resellers.filter(r => r.isActive).length}
                        </div>
                    </CardContent>
                </Card>
                <Card>
                    <CardHeader className="pb-2">
                        <CardTitle className="text-sm font-medium text-slate-600">Gold+ Tier</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold text-yellow-600">
                            {resellers.filter(r => ['gold', 'platinum'].includes(r.tier)).length}
                        </div>
                    </CardContent>
                </Card>
                <Card>
                    <CardHeader className="pb-2">
                        <CardTitle className="text-sm font-medium text-slate-600">Total Purchased</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">
                            {formatCurrency(resellers.reduce((acc, r) => acc + Number(r.totalPurchased), 0))}
                        </div>
                    </CardContent>
                </Card>
            </div>

            {/* Search */}
            <Card>
                <CardContent className="pt-6">
                    <div className="relative max-w-md">
                        <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                        <Input placeholder="Search resellers..." className="pl-10" />
                    </div>
                </CardContent>
            </Card>

            {/* Resellers Table */}
            <Card>
                <CardContent className="pt-6">
                    {resellers.length === 0 ? (
                        <div className="text-center py-12">
                            <Users className="h-16 w-16 mx-auto text-slate-300 mb-4" />
                            <h3 className="text-lg font-semibold text-slate-600">No resellers yet</h3>
                            <p className="text-slate-500 mb-4">Start by adding your first reseller partner.</p>
                            <Link href="/dashboard/resellers/new">
                                <Button>
                                    <Plus className="h-4 w-4 mr-2" />
                                    Add First Reseller
                                </Button>
                            </Link>
                        </div>
                    ) : (
                        <Table>
                            <TableHeader>
                                <TableRow>
                                    <TableHead>Reseller</TableHead>
                                    <TableHead>Contact</TableHead>
                                    <TableHead className="text-center">Tier</TableHead>
                                    <TableHead className="text-center">Orders</TableHead>
                                    <TableHead className="text-right">Total Purchased</TableHead>
                                    <TableHead className="text-right">Credit Limit</TableHead>
                                    <TableHead>Status</TableHead>
                                    <TableHead className="text-right">Actions</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {resellers.map((reseller) => (
                                    <TableRow key={reseller.id}>
                                        <TableCell>
                                            <div>
                                                <p className="font-medium">{reseller.name}</p>
                                                <p className="text-xs text-slate-500">{reseller.address || '-'}</p>
                                            </div>
                                        </TableCell>
                                        <TableCell>
                                            <div>
                                                <p className="text-sm">{reseller.contactPerson || '-'}</p>
                                                <p className="text-xs text-slate-500">{reseller.phone || '-'}</p>
                                            </div>
                                        </TableCell>
                                        <TableCell className="text-center">
                                            <Badge className={tierColors[reseller.tier] || tierColors.bronze}>
                                                <Crown className="h-3 w-3 mr-1" />
                                                {reseller.tier.charAt(0).toUpperCase() + reseller.tier.slice(1)}
                                            </Badge>
                                        </TableCell>
                                        <TableCell className="text-center font-medium">{reseller._count.orders}</TableCell>
                                        <TableCell className="text-right font-medium">
                                            {formatCurrency(Number(reseller.totalPurchased))}
                                        </TableCell>
                                        <TableCell className="text-right text-slate-600">
                                            {formatCurrency(Number(reseller.creditLimit))}
                                        </TableCell>
                                        <TableCell>
                                            <Badge variant={reseller.isActive ? "success" : "secondary"}>
                                                {reseller.isActive ? "Active" : "Inactive"}
                                            </Badge>
                                        </TableCell>
                                        <TableCell className="text-right">
                                            <Link href={`/dashboard/resellers/${reseller.id}/edit`}>
                                                <Button variant="ghost" size="icon">
                                                    <Edit className="h-4 w-4" />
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
