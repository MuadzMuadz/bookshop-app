"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Badge } from "@/components/ui/badge"
import { ArrowLeft, Save, Package, Plus, Trash2 } from "lucide-react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { formatCurrency } from "@/lib/utils"

interface Book {
    id: string
    isbn: string
    title: string
    author: string | null
    costFromPublisher: number
}

interface StockItem {
    bookId: string
    book: Book
    quantity: number
}

export default function StockInPage() {
    const router = useRouter()
    const [books, setBooks] = useState<Book[]>([])
    const [items, setItems] = useState<StockItem[]>([])
    const [selectedBookId, setSelectedBookId] = useState("")
    const [quantity, setQuantity] = useState("")
    const [isLoading, setIsLoading] = useState(false)
    const [batchNumber, setBatchNumber] = useState("")
    const [notes, setNotes] = useState("")

    useEffect(() => {
        fetchBooks()
    }, [])

    async function fetchBooks() {
        const res = await fetch("/api/books")
        const data = await res.json()
        setBooks(data)
    }

    const addItem = () => {
        if (!selectedBookId || !quantity) return

        const book = books.find(b => b.id === selectedBookId)
        if (!book) return

        const existing = items.find(i => i.bookId === selectedBookId)
        if (existing) {
            setItems(items.map(i =>
                i.bookId === selectedBookId
                    ? { ...i, quantity: i.quantity + parseInt(quantity) }
                    : i
            ))
        } else {
            setItems([...items, { bookId: selectedBookId, book, quantity: parseInt(quantity) }])
        }

        setSelectedBookId("")
        setQuantity("")
    }

    const removeItem = (bookId: string) => {
        setItems(items.filter(i => i.bookId !== bookId))
    }

    const totalItems = items.reduce((acc, i) => acc + i.quantity, 0)
    const totalCost = items.reduce((acc, i) => acc + (Number(i.book.costFromPublisher) * i.quantity), 0)

    async function handleSubmit() {
        if (items.length === 0) return
        setIsLoading(true)

        try {
            const res = await fetch("/api/inventory/stock-in", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    items: items.map(i => ({ bookId: i.bookId, quantity: i.quantity })),
                    batchNumber,
                    notes,
                }),
            })

            if (res.ok) {
                router.push("/dashboard/inventory")
                router.refresh()
            }
        } catch (error) {
            console.error("Failed to stock in:", error)
        } finally {
            setIsLoading(false)
        }
    }

    return (
        <div className="space-y-6">
            {/* Page Header */}
            <div className="flex items-center gap-4">
                <Link href="/dashboard/inventory">
                    <Button variant="ghost" size="icon">
                        <ArrowLeft className="h-5 w-5" />
                    </Button>
                </Link>
                <div>
                    <h1 className="text-3xl font-bold bg-gradient-to-r from-slate-900 to-slate-700 bg-clip-text text-transparent dark:from-white dark:to-slate-300">
                        Stock In
                    </h1>
                    <p className="text-slate-500 mt-1">
                        Record incoming stock from supplier.
                    </p>
                </div>
            </div>

            <div className="grid gap-6 lg:grid-cols-3">
                {/* Add Items */}
                <div className="lg:col-span-2 space-y-6">
                    <Card>
                        <CardHeader>
                            <CardTitle className="flex items-center gap-2">
                                <Package className="h-5 w-5" />
                                Add Items
                            </CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            <div className="grid gap-4 md:grid-cols-3">
                                <div className="md:col-span-2 space-y-2">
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
                                                    {book.title} ({book.isbn})
                                                </SelectItem>
                                            ))}
                                        </SelectContent>
                                    </Select>
                                </div>
                                <div className="space-y-2">
                                    <Label>Quantity</Label>
                                    <div className="flex gap-2">
                                        <Input
                                            type="number"
                                            placeholder="0"
                                            value={quantity}
                                            onChange={(e) => setQuantity(e.target.value)}
                                        />
                                        <Button onClick={addItem} disabled={!selectedBookId || !quantity}>
                                            <Plus className="h-4 w-4" />
                                        </Button>
                                    </div>
                                </div>
                            </div>
                        </CardContent>
                    </Card>

                    {/* Items List */}
                    <Card>
                        <CardHeader>
                            <CardTitle>Items ({items.length})</CardTitle>
                        </CardHeader>
                        <CardContent>
                            {items.length === 0 ? (
                                <div className="text-center py-8 text-slate-500">
                                    <Package className="h-12 w-12 mx-auto mb-3 text-slate-300" />
                                    <p>No items added yet</p>
                                </div>
                            ) : (
                                <div className="space-y-3">
                                    {items.map(item => (
                                        <div key={item.bookId} className="flex items-center justify-between p-4 rounded-xl bg-slate-50 dark:bg-slate-900">
                                            <div className="flex-1">
                                                <p className="font-medium">{item.book.title}</p>
                                                <p className="text-sm text-slate-500">{item.book.isbn}</p>
                                            </div>
                                            <div className="flex items-center gap-6">
                                                <div className="text-right">
                                                    <p className="text-sm text-slate-500">Qty</p>
                                                    <p className="font-bold">{item.quantity}</p>
                                                </div>
                                                <div className="text-right">
                                                    <p className="text-sm text-slate-500">Cost</p>
                                                    <p className="font-medium">{formatCurrency(Number(item.book.costFromPublisher) * item.quantity)}</p>
                                                </div>
                                                <Button variant="ghost" size="icon" className="text-red-500" onClick={() => removeItem(item.bookId)}>
                                                    <Trash2 className="h-4 w-4" />
                                                </Button>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </CardContent>
                    </Card>
                </div>

                {/* Summary */}
                <div className="space-y-6">
                    <Card>
                        <CardHeader>
                            <CardTitle>Details</CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            <div className="space-y-2">
                                <Label>Batch Number (Optional)</Label>
                                <Input
                                    placeholder="e.g. BATCH-2026-001"
                                    value={batchNumber}
                                    onChange={(e) => setBatchNumber(e.target.value)}
                                />
                            </div>
                            <div className="space-y-2">
                                <Label>Notes (Optional)</Label>
                                <textarea
                                    className="flex w-full rounded-xl border-2 border-slate-200 bg-white px-4 py-2 text-base shadow-sm transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 dark:border-slate-700 dark:bg-slate-900"
                                    rows={3}
                                    placeholder="Additional notes..."
                                    value={notes}
                                    onChange={(e) => setNotes(e.target.value)}
                                />
                            </div>
                        </CardContent>
                    </Card>

                    <Card>
                        <CardHeader>
                            <CardTitle>Summary</CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            <div className="flex justify-between">
                                <span className="text-slate-500">Total Items</span>
                                <span className="font-bold">{totalItems}</span>
                            </div>
                            <div className="flex justify-between">
                                <span className="text-slate-500">Unique Books</span>
                                <span className="font-bold">{items.length}</span>
                            </div>
                            <div className="flex justify-between border-t pt-4">
                                <span className="font-medium">Total Cost</span>
                                <span className="font-bold text-lg">{formatCurrency(totalCost)}</span>
                            </div>
                        </CardContent>
                    </Card>

                    <Button
                        className="w-full"
                        size="lg"
                        disabled={items.length === 0 || isLoading}
                        onClick={handleSubmit}
                    >
                        <Save className="h-4 w-4 mr-2" />
                        {isLoading ? "Processing..." : "Confirm Stock In"}
                    </Button>
                </div>
            </div>
        </div>
    )
}
