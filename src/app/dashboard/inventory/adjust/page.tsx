"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { ArrowLeft, Save, AlertTriangle, ArrowRight } from "lucide-react"
import Link from "next/link"
import { useRouter } from "next/navigation"

interface Book {
    id: string
    title: string
    isbn: string
    inventory: { totalQuantity: number } | null
}

export default function StockAdjustmentPage() {
    const router = useRouter()
    const [books, setBooks] = useState<Book[]>([])
    const [selectedBookId, setSelectedBookId] = useState("")
    const [adjustmentType, setAdjustmentType] = useState("damage")
    const [quantity, setQuantity] = useState("")
    const [notes, setNotes] = useState("")
    const [isLoading, setIsLoading] = useState(false)

    useEffect(() => {
        fetch("/api/books").then(res => res.json()).then(setBooks)
    }, [])

    const selectedBook = books.find(b => b.id === selectedBookId)

    async function handleSubmit(e: React.FormEvent) {
        e.preventDefault()
        if (!selectedBookId || !quantity) return

        setIsLoading(true)
        try {
            const res = await fetch("/api/inventory/adjust", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    bookId: selectedBookId,
                    type: adjustmentType,
                    quantity: parseInt(quantity),
                    notes
                }),
            })

            if (res.ok) {
                router.push("/dashboard/inventory")
                router.refresh()
            }
        } catch (error) {
            console.error("Failed to adjust stock", error)
        } finally {
            setIsLoading(false)
        }
    }

    return (
        <div className="space-y-6">
            <div className="flex items-center gap-4">
                <Link href="/dashboard/inventory">
                    <Button variant="ghost" size="icon">
                        <ArrowLeft className="h-5 w-5" />
                    </Button>
                </Link>
                <div>
                    <h1 className="text-3xl font-bold bg-gradient-to-r from-slate-900 to-slate-700 bg-clip-text text-transparent dark:from-white dark:to-slate-300">
                        Stock Adjustment
                    </h1>
                    <p className="text-slate-500 mt-1">
                        Manually adjust stock levels for damage, loss, or corrections.
                    </p>
                </div>
            </div>

            <div className="max-w-2xl">
                <Card>
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2">
                            <AlertTriangle className="h-5 w-5 text-amber-500" />
                            Adjustment Details
                        </CardTitle>
                    </CardHeader>
                    <CardContent>
                        <form onSubmit={handleSubmit} className="space-y-6">
                            <div className="space-y-2">
                                <Label>Select Book</Label>
                                <Select
                                    value={selectedBookId}
                                    onValueChange={setSelectedBookId}
                                >
                                    <SelectTrigger>
                                        <SelectValue placeholder="Choose a book..." />
                                    </SelectTrigger>
                                    <SelectContent>
                                        {books.map(book => (
                                            <SelectItem key={book.id} value={book.id}>
                                                {book.title} (Stock: {book.inventory?.totalQuantity || 0})
                                            </SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                            </div>

                            <div className="grid grid-cols-2 gap-4">
                                <div className="space-y-2">
                                    <Label>Adjustment Type</Label>
                                    <Select
                                        value={adjustmentType}
                                        onValueChange={setAdjustmentType}
                                    >
                                        <SelectTrigger>
                                            <SelectValue placeholder="Select type" />
                                        </SelectTrigger>
                                        <SelectContent>
                                            <SelectItem value="damage">Damage / Expired</SelectItem>
                                            <SelectItem value="loss">Lost / Theft</SelectItem>
                                            <SelectItem value="correction_remove">Correction (Remove)</SelectItem>
                                            <SelectItem value="correction_add">Correction (Add)</SelectItem>
                                        </SelectContent>
                                    </Select>
                                </div>
                                <div className="space-y-2">
                                    <Label>Quantity</Label>
                                    <Input
                                        type="number"
                                        placeholder="0"
                                        value={quantity}
                                        onChange={(e) => setQuantity(e.target.value)}
                                        required
                                        min="1"
                                    />
                                </div>
                            </div>

                            {selectedBook && (
                                <div className="p-4 rounded-xl bg-slate-50 border border-slate-100 dark:bg-slate-900 dark:border-slate-800">
                                    <div className="flex items-center justify-between text-sm">
                                        <span className="text-slate-500">Current Stock:</span>
                                        <span className="font-semibold">{selectedBook.inventory?.totalQuantity || 0}</span>
                                    </div>
                                    <div className="flex items-center justify-center py-2 text-slate-300">
                                        <ArrowRight className="h-4 w-4" />
                                    </div>
                                    <div className="flex items-center justify-between text-sm">
                                        <span className="text-slate-500">New Stock:</span>
                                        <span className={`font-bold ${adjustmentType === 'correction_add' ? 'text-emerald-600' : 'text-red-600'}`}>
                                            {(selectedBook.inventory?.totalQuantity || 0) + (adjustmentType === 'correction_add' ? 1 : -1) * (parseInt(quantity) || 0)}
                                        </span>
                                    </div>
                                </div>
                            )}

                            <div className="space-y-2">
                                <Label>Notes</Label>
                                <textarea
                                    className="flex w-full rounded-xl border-2 border-slate-200 bg-white px-4 py-2 text-base shadow-sm transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 dark:border-slate-700 dark:bg-slate-900"
                                    rows={3}
                                    placeholder="Reason for adjustment..."
                                    value={notes}
                                    onChange={(e) => setNotes(e.target.value)}
                                    required
                                />
                            </div>

                            <div className="flex justify-end gap-3 pt-4">
                                <Link href="/dashboard/inventory">
                                    <Button variant="outline" type="button">Cancel</Button>
                                </Link>
                                <Button
                                    type="submit"
                                    disabled={!selectedBookId || !quantity || isLoading}
                                    variant={adjustmentType === 'correction_add' ? 'default' : 'destructive'}
                                >
                                    <Save className="h-4 w-4 mr-2" />
                                    Apply Adjustment
                                </Button>
                            </div>
                        </form>
                    </CardContent>
                </Card>
            </div>
        </div>
    )
}
