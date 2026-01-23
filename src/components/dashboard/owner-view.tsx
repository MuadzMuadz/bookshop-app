"use client"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { DollarSign, TrendingUp, ShoppingCart, Award } from "lucide-react"
import { formatCurrency } from "@/lib/utils"

export function OwnerDashboard() {
    return (
        <div className="space-y-8">
            <div>
                <h1 className="text-4xl font-extrabold text-slate-900 dark:text-white tracking-tight">
                    Owner Overview
                </h1>
                <p className="text-xl text-slate-500 mt-2">
                    Key metrics for immediate business insight.
                </p>
            </div>

            <div className="grid gap-6 md:grid-cols-3">
                {/* Revenue */}
                <Card className="border-l-4 border-indigo-600 shadow-sm hover:shadow-md transition-shadow">
                    <CardHeader className="pb-2">
                        <CardTitle className="text-lg font-medium text-slate-500 uppercase tracking-wide">
                            Total Revenue
                        </CardTitle>
                    </CardHeader>
                    <CardContent>
                        <div className="flex items-center gap-4">
                            <div className="p-4 bg-indigo-50 rounded-full dark:bg-indigo-900/20">
                                <DollarSign className="w-8 h-8 text-indigo-600 dark:text-indigo-400" />
                            </div>
                            <div>
                                <div className="text-4xl font-bold text-slate-900 dark:text-white">
                                    {formatCurrency(125000000)}
                                </div>
                                <div className="text-sm font-medium text-emerald-600 mt-1 flex items-center">
                                    <TrendingUp className="w-4 h-4 mr-1" />
                                    +15% This Month
                                </div>
                            </div>
                        </div>
                    </CardContent>
                </Card>

                {/* Profit */}
                <Card className="border-l-4 border-emerald-600 shadow-sm hover:shadow-md transition-shadow">
                    <CardHeader className="pb-2">
                        <CardTitle className="text-lg font-medium text-slate-500 uppercase tracking-wide">
                            Net Profit (Est)
                        </CardTitle>
                    </CardHeader>
                    <CardContent>
                        <div className="flex items-center gap-4">
                            <div className="p-4 bg-emerald-50 rounded-full dark:bg-emerald-900/20">
                                <Award className="w-8 h-8 text-emerald-600 dark:text-emerald-400" />
                            </div>
                            <div>
                                <div className="text-4xl font-bold text-slate-900 dark:text-white">
                                    {formatCurrency(45000000)}
                                </div>
                                <div className="text-sm font-medium text-slate-500 mt-1">
                                    Calculated Margin: 30%
                                </div>
                            </div>
                        </div>
                    </CardContent>
                </Card>

                {/* Top Seller */}
                <Card className="border-l-4 border-amber-500 shadow-sm hover:shadow-md transition-shadow">
                    <CardHeader className="pb-2">
                        <CardTitle className="text-lg font-medium text-slate-500 uppercase tracking-wide">
                            Best Seller
                        </CardTitle>
                    </CardHeader>
                    <CardContent>
                        <div className="flex items-center gap-4">
                            <div className="p-4 bg-amber-50 rounded-full dark:bg-amber-900/20">
                                <ShoppingCart className="w-8 h-8 text-amber-600 dark:text-amber-400" />
                            </div>
                            <div>
                                <div className="text-2xl font-bold text-slate-900 dark:text-white line-clamp-1">
                                    Laskar Pelangi
                                </div>
                                <div className="text-sm font-medium text-slate-500 mt-1">
                                    Sold 145 copies
                                </div>
                            </div>
                        </div>
                    </CardContent>
                </Card>
            </div>

            <div className="grid gap-6 md:grid-cols-2">
                <Card className="bg-slate-900 text-white">
                    <CardHeader>
                        <CardTitle className="text-2xl">Quick Actions</CardTitle>
                    </CardHeader>
                    <CardContent className="grid gap-4">
                        <button className="w-full text-left p-4 rounded-lg bg-white/10 hover:bg-white/20 transition-colors flex items-center justify-between group">
                            <span className="font-semibold text-lg">Check Low Stock Items</span>
                            <span className="bg-white text-slate-900 px-3 py-1 rounded-full text-sm font-bold group-hover:scale-110 transition-transform">View 3 Items</span>
                        </button>
                        <button className="w-full text-left p-4 rounded-lg bg-white/10 hover:bg-white/20 transition-colors flex items-center justify-between group">
                            <span className="font-semibold text-lg">Approve Pending Wholesale Orders</span>
                            <span className="bg-white text-slate-900 px-3 py-1 rounded-full text-sm font-bold group-hover:scale-110 transition-transform">2 Pending</span>
                        </button>
                    </CardContent>
                </Card>
            </div>
        </div>
    )
}
