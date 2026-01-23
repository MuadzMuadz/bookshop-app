import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { ClipboardList, Play, Clock, CheckCircle } from "lucide-react"
import Link from "next/link"

export default function OpnamePage() {
    return (
        <div className="space-y-6">
            {/* Page Header */}
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-3xl font-bold bg-gradient-to-r from-slate-900 to-slate-700 bg-clip-text text-transparent dark:from-white dark:to-slate-300">
                        Stock Opname
                    </h1>
                    <p className="text-slate-500 mt-1">
                        Physical inventory counting and reconciliation.
                    </p>
                </div>
                <Link href="/dashboard/opname/new">
                    <Button>
                        <Play className="h-4 w-4 mr-2" />
                        Start New Opname
                    </Button>
                </Link>
            </div>

            {/* Info Card */}
            <Card className="bg-gradient-to-r from-amber-50 to-orange-50 border-amber-200 dark:from-amber-950/30 dark:to-orange-950/30 dark:border-amber-800">
                <CardContent className="pt-6">
                    <div className="flex items-start gap-4">
                        <div className="p-3 rounded-xl bg-amber-100 dark:bg-amber-900/50">
                            <ClipboardList className="h-6 w-6 text-amber-600" />
                        </div>
                        <div>
                            <h3 className="font-semibold text-amber-800 dark:text-amber-200">What is Stock Opname?</h3>
                            <p className="text-sm text-amber-700 dark:text-amber-300 mt-1">
                                Stock opname is the process of physically counting all inventory items and comparing
                                them with system records. This helps identify discrepancies, losses, or damages.
                            </p>
                        </div>
                    </div>
                </CardContent>
            </Card>

            {/* Steps */}
            <div className="grid gap-4 md:grid-cols-3">
                <Card>
                    <CardHeader>
                        <div className="flex items-center gap-3">
                            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-indigo-100 text-indigo-600 font-bold dark:bg-indigo-900/50">
                                1
                            </div>
                            <CardTitle className="text-lg">Start Session</CardTitle>
                        </div>
                    </CardHeader>
                    <CardContent>
                        <p className="text-sm text-slate-500">
                            Create a new opname session. The system will record the expected quantities
                            for all items in inventory.
                        </p>
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader>
                        <div className="flex items-center gap-3">
                            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-purple-100 text-purple-600 font-bold dark:bg-purple-900/50">
                                2
                            </div>
                            <CardTitle className="text-lg">Count Items</CardTitle>
                        </div>
                    </CardHeader>
                    <CardContent>
                        <p className="text-sm text-slate-500">
                            Go through each location and count the actual quantities.
                            Enter the counted numbers for each book.
                        </p>
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader>
                        <div className="flex items-center gap-3">
                            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-emerald-100 text-emerald-600 font-bold dark:bg-emerald-900/50">
                                3
                            </div>
                            <CardTitle className="text-lg">Reconcile</CardTitle>
                        </div>
                    </CardHeader>
                    <CardContent>
                        <p className="text-sm text-slate-500">
                            Review discrepancies, add notes for any differences,
                            and finalize the opname to update inventory.
                        </p>
                    </CardContent>
                </Card>
            </div>

            {/* Recent Sessions */}
            <Card>
                <CardHeader>
                    <CardTitle>Recent Sessions</CardTitle>
                </CardHeader>
                <CardContent>
                    <div className="text-center py-12">
                        <ClipboardList className="h-16 w-16 mx-auto text-slate-300 mb-4" />
                        <h3 className="text-lg font-semibold text-slate-600">No opname sessions yet</h3>
                        <p className="text-slate-500 mb-4">Start your first stock opname to reconcile inventory.</p>
                        <Link href="/dashboard/opname/new">
                            <Button>
                                <Play className="h-4 w-4 mr-2" />
                                Start New Opname
                            </Button>
                        </Link>
                    </div>
                </CardContent>
            </Card>
        </div>
    )
}
