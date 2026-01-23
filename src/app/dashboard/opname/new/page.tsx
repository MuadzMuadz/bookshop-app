"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Search, Plus, Save, ArrowLeft, Trash2 } from "lucide-react"
import Link from "next/link"
import { useRouter } from "next/navigation"

interface Book {
    id: string
    title: string
    isbn: string
    inventory: { totalQuantity: number } | null
}

interface OpnameItem {
    bookId: string
    book: Book
    systemQty: number
    countedQty: number
}

export default function NewOpnamePage() {
    const router = useRouter()
    const [books, setBooks] = useState<Book[]>([])
    const [items, setItems] = useState<OpnameItem[]>([])
    const [search, setSearch] = useState("")
    const [notes, setNotes] = useState("")
    const [isLoading, setIsLoading] = useState(false)

    // Fetch books for search
    useEffect(() => {
        fetch("/api/books").then(r => r.json()).then(setBooks)
    }, [])

    const filteredBooks = search ? books.filter(b =>
        b.title.toLowerCase().includes(search.toLowerCase()) ||
        b.isbn.includes(search)
    ).slice(0, 5) : []

    const addItem = (book: Book) => {
        if (items.some(i => i.bookId === book.id)) return
        setItems([...items, {
            bookId: book.id,
            book,
            systemQty: book.inventory?.totalQuantity || 0,
            countedQty: book.inventory?.totalQuantity || 0 // Default to system qty
        }])
        setSearch("")
    }

    const updateCount = (bookId: string, qty: number) => {
        setItems(items.map(i => i.bookId === bookId ? { ...i, countedQty: qty } : i))
    }

    const removeItem = (bookId: string) => {
        setItems(items.filter(i => i.bookId !== bookId))
    }

    const handleSubmit = async () => {
        if (items.length === 0) return
        setIsLoading(true)

        try {
            const res = await fetch("/api/inventory/opname", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    items: items.map(i => ({
                        bookId: i.bookId,
                        countedQty: i.countedQty
                    })),
                    notes
                })
            })

            if (res.ok) {
                router.push("/dashboard/reports/inventory") // Redirect to history
                router.refresh()
            }
        } catch (error) {
            console.error("Opname failed", error)
        } finally {
            setIsLoading(false)
        }
    }

    return (
        <div className="space-y-6">
            <div className="flex items-center gap-4">
                <Link href="/dashboard/opname">
                    <Button variant="ghost" size="icon">
                        <ArrowLeft className="h-5 w-5" />
                    </Button>
                </Link>
                <div>
                    <h1 className="text-3xl font-bold bg-gradient-to-r from-slate-900 to-slate-700 bg-clip-text text-transparent dark:from-white dark:to-slate-300">
                        New Opname Session
                    </h1>
                    <p className="text-slate-500 mt-1">
                        Count items and reconcile differences.
                    </p>
                </div>
            </div>

            <div className="grid gap-6 lg:grid-cols-3">
                <div className="lg:col-span-2 space-y-6">
                    <Card>
                        <CardHeader>
                            <CardTitle>Count Items</CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            <div className="relative">
                                <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                                <Input
                                    placeholder="Scan ISBN or search title to add..."
                                    className="pl-10"
                                    value={search}
                                    onChange={(e) => setSearch(e.target.value)}
                                />
                                {search && filteredBooks.length > 0 && (
                                    <div className="absolute top-full left-0 right-0 mt-2 bg-white dark:bg-slate-900 border rounded-xl shadow-lg z-10 overflow-hidden">
                                        {filteredBooks.map(book => (
                                            <button
                                                key={book.id}
                                                className="w-full text-left p-3 hover:bg-slate-50 dark:hover:bg-slate-800 flex justify-between items-center"
                                                onClick={() => addItem(book)}
                                            >
                                                <div>
                                                    <p className="font-medium text-sm">{book.title}</p>
                                                    <p className="text-xs text-slate-500">{book.isbn}</p>
                                                </div>
                                                <Plus className="h-4 w-4 text-slate-400" />
                                            </button>
                                        ))}
                                    </div>
                                )}
                            </div>

                            <div className="space-y-2">
                                {items.length === 0 ? (
                                    <div className="text-center py-12 text-slate-500 border-2 border-dashed rounded-xl">
                                        <p>No items added to session</p>
                                    </div>
                                ) : (
                                    items.map(item => (
                                        <div key={item.bookId} className="flex items-center gap-4 p-4 rounded-xl bg-slate-50 dark:bg-slate-900">
                                            <div className="flex-1">
                                                <p className="font-medium">{item.book.title}</p>
                                                <p className="text-xs text-slate-500">System Stock: {item.systemQty}</p>
                                            </div>
                                            <div className="flex items-center gap-3">
                                                <div className="text-right">
                                                    <p className="text-xs text-slate-500 mb-1">Actual Count</p>
                                                    <Input
                                                        type="number"
                                                        className="w-24 h-9"
                                                        value={item.countedQty}
                                                        onChange={(e) => updateCount(item.bookId, parseInt(e.target.value) || 0)}
                                                    />
                                                </div>
                                                <div className="text-right w-16">
                                                    <p className="text-xs text-slate-500 mb-1">Diff</p>
                                                    <p className={`font-bold ${item.countedQty - item.systemQty === 0 ? 'text-slate-400' :
                                                            item.countedQty - item.systemQty > 0 ? 'text-emerald-600' : 'text-red-600'
                                                        }`}>
                                                        {item.countedQty - item.systemQty > 0 ? '+' : ''}
                                                        {item.countedQty - item.systemQty}
                                                    </p>
                                                </div>
                                                <Button variant="ghost" size="icon" className="text-red-500" onClick={() => removeItem(item.bookId)}>
                                                    <Trash2 className="h-4 w-4" />
                                                </Button>
                                            </div>
                                        </div>
                                    ))
                                )}
                            </div>
                        </CardContent>
                    </Card>
                </div>

                <div className="space-y-6">
                    <Card>
                        <CardHeader>
                            <CardTitle>Session Details</CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            <div className="space-y-2">
                                <p className="text-sm font-medium">Notes</p>
                                <textarea
                                    className="flex w-full rounded-xl border-2 border-slate-200 bg-white px-4 py-2 text-base shadow-sm transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 dark:border-slate-700 dark:bg-slate-900"
                                    rows={4}
                                    placeholder="Opname description..."
                                    value={notes}
                                    onChange={(e) => setNotes(e.target.value)}
                                />
                            </div>

                            <div className="pt-4 border-t">
                                <div className="flex justify-between mb-2">
                                    <span className="text-sm text-slate-500">Total Items</span>
                                    <span className="font-medium">{items.length}</span>
                                </div>
                                <div className="flex justify-between mb-2">
                                    <span className="text-sm text-slate-500">Total Variance</span>
                                    <span className={`font-medium ${items.reduce((acc, i) => acc + (i.countedQty - i.systemQty), 0) !== 0 ? 'text-amber-600' : ''
                                        }`}>
                                        {items.reduce((acc, i) => acc + (i.countedQty - i.systemQty), 0)} units
                                    </span>
                                </div>
                            </div>

                            <Button className="w-full" size="lg" disabled={items.length === 0 || isLoading} onClick={handleSubmit}>
                                <Save className="h-4 w-4 mr-2" />
                                {isLoading ? "Saving..." : "Submit Opname"}
                            </Button>
                        </CardContent>
                    </Card>
                </div>
            </div>
        </div>
    )
}
