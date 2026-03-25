export const dynamic = 'force-dynamic'

import { prisma } from "@/lib/prisma"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Plus, Users, ShoppingBag } from "lucide-react"
import Link from "next/link"
import { formatCurrency } from "@/lib/utils"
import { getUserRole } from "@/lib/api-auth"
import { redirect } from "next/navigation"

async function getResellers() {
    const resellers = await prisma.reseller.findMany({
        orderBy: { totalPurchased: 'desc' }
    })
    return resellers
}

export default async function ResellersPage() {
    // Check access - only owner and admin can access
    const role = await getUserRole()
    if (!['owner', 'admin'].includes(role)) {
        redirect('/dashboard')
    }

    const resellers = await getResellers()

    return (
        <div className="space-y-6">
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-3xl font-bold bg-gradient-to-r from-slate-900 to-slate-700 bg-clip-text text-transparent dark:from-white dark:to-slate-300">
                        Resellers
                    </h1>
                    <p className="text-slate-500 mt-1">
                        Manage your B2B partners and their performance.
                    </p>
                </div>
                <Link href="/dashboard/resellers/new">
                    <Button>
                        <Plus className="h-4 w-4 mr-2" />
                        Add Reseller
                    </Button>
                </Link>
            </div>

            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                {resellers.map((reseller) => (
                    <Link key={reseller.id} href={`/dashboard/resellers/${reseller.id}/edit`}>
                        <Card className="hover:shadow-lg transition-shadow cursor-pointer h-full">
                            <CardHeader className="pb-2">
                                <div className="flex justify-between items-start">
                                    <div className="h-10 w-10 rounded-full bg-indigo-100 flex items-center justify-center text-indigo-600 font-bold text-lg dark:bg-indigo-900 dark:text-indigo-300">
                                        {reseller.name.charAt(0)}
                                    </div>
                                    <Badge variant={
                                        reseller.tier === 'platinum' ? 'default' :
                                            reseller.tier === 'gold' ? 'warning' :
                                                reseller.tier === 'silver' ? 'secondary' : 'outline'
                                    }>
                                        {reseller.tier.toUpperCase()}
                                    </Badge>
                                </div>
                                <CardTitle className="mt-4">{reseller.name}</CardTitle>
                            </CardHeader>
                            <CardContent>
                                <div className="space-y-3 text-sm">
                                    <div className="flex items-center text-slate-500">
                                        <Users className="h-4 w-4 mr-2" />
                                        {reseller.contactPerson || '-'}
                                    </div>
                                    <div className="flex items-center text-slate-500">
                                        <ShoppingBag className="h-4 w-4 mr-2" />
                                        {reseller.totalOrders} Orders
                                    </div>
                                    <div className="pt-2 border-t border-slate-100 dark:border-slate-800">
                                        <div className="flex justify-between">
                                            <span className="text-slate-500">Total Purchased</span>
                                            <span className="font-semibold">{formatCurrency(Number(reseller.totalPurchased))}</span>
                                        </div>
                                    </div>
                                </div>
                            </CardContent>
                        </Card>
                    </Link>
                ))}
            </div>
        </div>
    )
}
