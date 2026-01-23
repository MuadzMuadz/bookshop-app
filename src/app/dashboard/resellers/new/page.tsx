"use client"

import { useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { ArrowLeft, Save, UserPlus } from "lucide-react"
import Link from "next/link"
import { useRouter } from "next/navigation"

export default function NewResellerPage() {
    const router = useRouter()
    const [isLoading, setIsLoading] = useState(false)

    async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
        e.preventDefault()
        setIsLoading(true)

        const formData = new FormData(e.currentTarget)
        const data = {
            name: formData.get("name"),
            contactPerson: formData.get("contactPerson"),
            phone: formData.get("phone"),
            email: formData.get("email"),
            address: formData.get("address"),
            tier: formData.get("tier"),
            creditLimit: formData.get("creditLimit"),
            creditTermDays: formData.get("creditTermDays"),
        }

        try {
            const res = await fetch("/api/resellers", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(data),
            })

            if (res.ok) {
                router.push("/dashboard/resellers")
                router.refresh()
            }
        } catch (error) {
            console.error("Failed to create reseller:", error)
        } finally {
            setIsLoading(false)
        }
    }

    return (
        <div className="space-y-6">
            {/* Page Header */}
            <div className="flex items-center gap-4">
                <Link href="/dashboard/resellers">
                    <Button variant="ghost" size="icon">
                        <ArrowLeft className="h-5 w-5" />
                    </Button>
                </Link>
                <div>
                    <h1 className="text-3xl font-bold bg-gradient-to-r from-slate-900 to-slate-700 bg-clip-text text-transparent dark:from-white dark:to-slate-300">
                        Add New Reseller
                    </h1>
                    <p className="text-slate-500 mt-1">
                        Register a new B2B partner.
                    </p>
                </div>
            </div>

            <form onSubmit={handleSubmit}>
                <div className="grid gap-6 lg:grid-cols-2">
                    {/* Basic Info */}
                    <Card>
                        <CardHeader>
                            <CardTitle className="flex items-center gap-2">
                                <UserPlus className="h-5 w-5" />
                                Reseller Information
                            </CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            <div className="space-y-2">
                                <Label htmlFor="name">Reseller / Store Name *</Label>
                                <Input id="name" name="name" placeholder="e.g. Toko Buku Sejahtera" required />
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="contactPerson">Contact Person *</Label>
                                <Input id="contactPerson" name="contactPerson" placeholder="Full name" required />
                            </div>
                            <div className="grid grid-cols-2 gap-4">
                                <div className="space-y-2">
                                    <Label htmlFor="phone">Phone *</Label>
                                    <Input id="phone" name="phone" placeholder="08..." required />
                                </div>
                                <div className="space-y-2">
                                    <Label htmlFor="email">Email</Label>
                                    <Input id="email" name="email" type="email" placeholder="email@example.com" />
                                </div>
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="address">Address</Label>
                                <textarea
                                    id="address"
                                    name="address"
                                    rows={3}
                                    className="flex w-full rounded-xl border-2 border-slate-200 bg-white px-4 py-2 text-base shadow-sm transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:border-indigo-500 dark:border-slate-700 dark:bg-slate-900"
                                    placeholder="Full address..."
                                />
                            </div>
                        </CardContent>
                    </Card>

                    {/* Business Terms */}
                    <Card>
                        <CardHeader>
                            <CardTitle>Business Terms</CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            <div className="space-y-2">
                                <Label htmlFor="tier">Partnership Tier</Label>
                                <Select name="tier" defaultValue="bronze">
                                    <SelectTrigger id="tier">
                                        <SelectValue placeholder="Select tier" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="bronze">Bronze (Standard)</SelectItem>
                                        <SelectItem value="silver">Silver</SelectItem>
                                        <SelectItem value="gold">Gold</SelectItem>
                                        <SelectItem value="platinum">Platinum (VIP)</SelectItem>
                                    </SelectContent>
                                </Select>
                                <p className="text-xs text-slate-500">Determines pricing levels and priority</p>
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="creditLimit">Credit Limit (Rp)</Label>
                                <Input id="creditLimit" name="creditLimit" type="number" placeholder="0" />
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="creditTermDays">Credit Term (Days)</Label>
                                <Input id="creditTermDays" name="creditTermDays" type="number" placeholder="0" />
                                <p className="text-xs text-slate-500">Days allowed for payment after invoice</p>
                            </div>
                        </CardContent>
                    </Card>
                </div>

                {/* Submit Button */}
                <div className="flex justify-end gap-3 mt-6">
                    <Link href="/dashboard/resellers">
                        <Button variant="outline" type="button">Cancel</Button>
                    </Link>
                    <Button type="submit" disabled={isLoading}>
                        <Save className="h-4 w-4 mr-2" />
                        {isLoading ? "Saving..." : "Save Reseller"}
                    </Button>
                </div>
            </form>
        </div>
    )
}
