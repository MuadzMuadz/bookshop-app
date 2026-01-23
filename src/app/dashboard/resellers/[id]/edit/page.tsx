"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { ArrowLeft, Save, Users } from "lucide-react"
import Link from "next/link"
import { useRouter, useParams } from "next/navigation"

export default function EditResellerPage() {
    const router = useRouter()
    const { id } = useParams()
    const [isLoading, setIsLoading] = useState(false)
    const [isFetching, setIsFetching] = useState(true)
    const [reseller, setReseller] = useState<any>(null)

    useEffect(() => {
        async function fetchReseller() {
            try {
                // Assuming generic GET /api/resellers?id=... logic
                const res = await fetch(`/api/resellers?id=${id}`)
                // Note: If this API returns all, we filter. If single, use it.
                if (res.ok) {
                    const data = await res.json()
                    if (Array.isArray(data)) {
                        const found = data.find((r: any) => r.id === id)
                        setReseller(found)
                    } else {
                        setReseller(data)
                    }
                }
            } catch (error) {
                console.error("Failed to load reseller", error)
            } finally {
                setIsFetching(false)
            }
        }
        if (id) fetchReseller()
    }, [id])

    async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
        e.preventDefault()
        setIsLoading(true)

        const formData = new FormData(e.currentTarget)
        const data = {
            id,
            name: formData.get("name"),
            contactPerson: formData.get("contactPerson"),
            phone: formData.get("phone"),
            address: formData.get("address"),
            tier: formData.get("tier"),
            creditLimit: parseFloat(formData.get("creditLimit") as string),
        }

        try {
            const res = await fetch("/api/resellers", {
                method: "PUT",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(data),
            })

            if (res.ok) {
                router.push("/dashboard/resellers")
                router.refresh()
            }
        } catch (error) {
            console.error("Failed to update reseller:", error)
        } finally {
            setIsLoading(false)
        }
    }

    if (isFetching) return <div className="p-8 text-center">Loading...</div>
    if (!reseller) return <div className="p-8 text-center">Reseller not found</div>

    return (
        <div className="space-y-6">
            <div className="flex items-center gap-4">
                <Link href="/dashboard/resellers">
                    <Button variant="ghost" size="icon">
                        <ArrowLeft className="h-5 w-5" />
                    </Button>
                </Link>
                <div>
                    <h1 className="text-3xl font-bold bg-gradient-to-r from-slate-900 to-slate-700 bg-clip-text text-transparent dark:from-white dark:to-slate-300">
                        Edit Reseller
                    </h1>
                    <p className="text-slate-500 mt-1">
                        Update partner information.
                    </p>
                </div>
            </div>

            <form onSubmit={handleSubmit}>
                <Card>
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2">
                            <Users className="h-5 w-5" />
                            Reseller Information
                        </CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        <div className="grid gap-4 md:grid-cols-2">
                            <div className="space-y-2">
                                <Label htmlFor="name">Reseller Name *</Label>
                                <Input id="name" name="name" defaultValue={reseller.name} required />
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="contactPerson">Contact Person *</Label>
                                <Input id="contactPerson" name="contactPerson" defaultValue={reseller.contactPerson} required />
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="phone">Phone Number *</Label>
                                <Input id="phone" name="phone" defaultValue={reseller.phone} required />
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="address">Address</Label>
                                <Input id="address" name="address" defaultValue={reseller.address} />
                            </div>
                        </div>

                        <div className="grid gap-4 md:grid-cols-2 pt-4 border-t border-slate-100 dark:border-slate-800">
                            <div className="space-y-2">
                                <Label htmlFor="tier">Partnership Tier</Label>
                                <Select name="tier" defaultValue={reseller.tier}>
                                    <SelectTrigger id="tier">
                                        <SelectValue placeholder="Select tier" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="bronze">Bronze (Default)</SelectItem>
                                        <SelectItem value="silver">Silver</SelectItem>
                                        <SelectItem value="gold">Gold</SelectItem>
                                        <SelectItem value="platinum">Platinum</SelectItem>
                                    </SelectContent>
                                </Select>
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="creditLimit">Credit Limit (Rp)</Label>
                                <Input
                                    id="creditLimit"
                                    name="creditLimit"
                                    type="number"
                                    defaultValue={reseller.creditLimit}
                                    required
                                />
                            </div>
                        </div>
                    </CardContent>
                </Card>

                <div className="flex justify-end gap-3 mt-6">
                    <Link href="/dashboard/resellers">
                        <Button variant="outline" type="button">Cancel</Button>
                    </Link>
                    <Button type="submit" disabled={isLoading}>
                        <Save className="h-4 w-4 mr-2" />
                        {isLoading ? "Saving..." : "Update Reseller"}
                    </Button>
                </div>
            </form>
        </div>
    )
}
