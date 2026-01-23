"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Badge } from "@/components/ui/badge"
import { ArrowLeft, Save, Plus, Trash2, Search, Truck } from "lucide-react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { formatCurrency } from "@/lib/utils"

interface Reseller {
    id: string
    name: string
    tier: string
    creditLimit: number
}

interface Book {
    id: string
    isbn: string
    title: string
    wholesalePrice: number
    inventory: { totalQuantity: number } | null
}

interface OrderItem {
    bookId: string
    book: Book
    quantity: number
    price: number
}

export default function NewWholesalePage() {
    const router = useRouter()
    const [resellers, setResellers] = useState<Reseller[]>([])
    const [books, setBooks] = useState<Book[]>([])

    const [selectedResellerId, setSelectedResellerId] = useState("")
    const [selectedBookId, setSelectedBookId] = useState("")
    const [quantity, setQuantity] = useState("")
    const [dueDate, setDueDate] = useState("")
    const [notes, setNotes] = useState("")
    const [paymentMethod, setPaymentMethod] = useState("transfer")
    const [deliveryType, setDeliveryType] = useState("pickup")
    const [shippingAddress, setShippingAddress] = useState("")

    const [items, setItems] = useState<OrderItem[]>([])
    const [isLoading, setIsLoading] = useState(false)
    const [isDataLoaded, setIsDataLoaded] = useState(false)

    useEffect(() => {
        async function fetchData() {
            try {
                const [resellersRes, booksRes] = await Promise.all([
                    fetch("/api/resellers").then(r => r.json()),
                    fetch("/api/books").then(r => r.json())
                ])
                // Need to handle if api returns array or object with error
                if (Array.isArray(resellersRes)) setResellers(resellersRes)
                if (Array.isArray(booksRes)) setBooks(booksRes)
                setIsDataLoaded(true)
            } catch (error) {
                console.error("Failed to load data", error)
            }
        }
        fetchData()
    }, [])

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
            setItems([...items, {
                bookId: selectedBookId,
                book,
                quantity: parseInt(quantity),
                price: Number(book.wholesalePrice)
            }])
        }

        // Check tier pricing manually if needed, or keep simple for now

        setSelectedBookId("")
        setQuantity("")
    }

    const removeItem = (bookId: string) => {
        setItems(items.filter(i => i.bookId !== bookId))
    }

    const subtotal = items.reduce((acc, i) => acc + (i.price * i.quantity), 0)

    async function handleSubmit() {
        if (!selectedResellerId || items.length === 0) return
        setIsLoading(true)

        try {
            const res = await fetch("/api/wholesale", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    resellerId: selectedResellerId,
                    items: items.map(i => ({
                        bookId: i.bookId,
                        quantity: i.quantity,
                        unitPrice: i.price,
                        totalPrice: i.price * i.quantity
                    })),
                    dueDate: dueDate || null,
                    notes,
                    paymentMethod,
                    deliveryType,
                    shippingAddress: deliveryType === 'delivery' ? shippingAddress : null
                }),
            })

            if (res.ok) {
                router.push("/dashboard/wholesale")
                router.refresh()
            }
        } catch (error) {
            console.error("Failed to create order:", error)
        } finally {
            setIsLoading(false)
        }
    }

    if (!isDataLoaded) {
        return <div className="p-8 text-center">Loading...</div>
    }

    return (
        <div className="space-y-6">
            {/* Page Header */}
            <div className="flex items-center gap-4">
                <Link href="/dashboard/wholesale">
                    <Button variant="ghost" size="icon">
                        <ArrowLeft className="h-5 w-5" />
                    </Button>
                </Link>
                <div>
                    <h1 className="text-3xl font-bold bg-gradient-to-r from-slate-900 to-slate-700 bg-clip-text text-transparent dark:from-white dark:to-slate-300">
                        New Wholesale Order
                    </h1>
                    <p className="text-slate-500 mt-1">
                        Create a new bulk order for a reseller.
                    </p>
                </div>
            </div>

            <div className="grid gap-6 lg:grid-cols-3">
                {/* Left Col: Order Details */}
                <div className="lg:col-span-2 space-y-6">
                    <Card>
                        <CardHeader>
                            <CardTitle className="flex items-center gap-2">
                                <Truck className="h-5 w-5" />
                                Order Items
                            </CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            {/* Reseller Selection */}
                            <div className="space-y-2">
                                <Label>Select Reseller</Label>
                                <Select
                                    value={selectedResellerId}
                                    onValueChange={setSelectedResellerId}
                                >
                                    <SelectTrigger>
                                        <SelectValue placeholder="Choose a reseller..." />
                                    </SelectTrigger>
                                    <SelectContent>
                                        {resellers.map(r => (
                                            <SelectItem key={r.id} value={r.id}>
                                                {r.name} ({r.tier})
                                            </SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                            </div>

                            {/* Add Items Form */}
                            <div className="grid gap-4 md:grid-cols-3 pt-4 border-t border-slate-100 dark:border-slate-800">
                                <div className="md:col-span-2 space-y-2">
                                    <Label>Acc Product</Label>
                                    <Select
                                        value={selectedBookId}
                                        onValueChange={setSelectedBookId}
                                        disabled={!selectedResellerId}
                                    >
                                        <SelectTrigger className="w-full">
                                            <SelectValue placeholder="Choose a book..." />
                                        </SelectTrigger>
                                        <SelectContent>
                                            {books.map(book => (
                                                <SelectItem key={book.id} value={book.id}>
                                                    {book.title} - {formatCurrency(Number(book.wholesalePrice))}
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
                                            disabled={!selectedResellerId}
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
                            <CardTitle>Items in Order ({items.length})</CardTitle>
                        </CardHeader>
                        <CardContent>
                            {items.length === 0 ? (
                                <div className="text-center py-8 text-slate-500">
                                    <Search className="h-12 w-12 mx-auto mb-3 text-slate-300" />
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
                                                    <p className="text-sm text-slate-500">Total</p>
                                                    <p className="font-medium">{formatCurrency(item.price * item.quantity)}</p>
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

                {/* Right Col: Summary */}
                <div className="space-y-6">
                    <Card>
                        <CardHeader>
                            <CardTitle>Order Summary</CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            <div className="space-y-2">
                                <Label>Payment Due Date</Label>
                                <Input type="date" value={dueDate} onChange={(e) => setDueDate(e.target.value)} />
                            </div>
                            {/* Payment Method */}
                            <div className="space-y-2">
                                <Label>Payment Method</Label>
                                <Select
                                    value={paymentMethod}
                                    onValueChange={setPaymentMethod}
                                >
                                    <SelectTrigger>
                                        <SelectValue placeholder="Select method" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="transfer">Bank Transfer</SelectItem>
                                        <SelectItem value="cash">Cash</SelectItem>
                                        <SelectItem value="check">Check / Giro</SelectItem>
                                        <SelectItem value="qris">QRIS</SelectItem>
                                    </SelectContent>
                                </Select>
                            </div>

                            {/* Delivery Type */}
                            <div className="space-y-2">
                                <Label>Delivery Type</Label>
                                <Select
                                    value={deliveryType}
                                    onValueChange={setDeliveryType}
                                >
                                    <SelectTrigger>
                                        <SelectValue placeholder="Select delivery" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="pickup">Pickup (Ambil Sendiri)</SelectItem>
                                        <SelectItem value="delivery">Delivery (Dikirim)</SelectItem>
                                    </SelectContent>
                                </Select>
                            </div>

                            {/* Shipping Address (only for delivery) */}
                            {deliveryType === 'delivery' && (
                                <div className="space-y-2">
                                    <Label>Shipping Address</Label>
                                    <textarea
                                        className="flex w-full rounded-xl border-2 border-slate-200 bg-white px-4 py-2 text-base shadow-sm transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 dark:border-slate-700 dark:bg-slate-900"
                                        rows={2}
                                        placeholder="Enter delivery address..."
                                        value={shippingAddress}
                                        onChange={(e) => setShippingAddress(e.target.value)}
                                    />
                                </div>
                            )}

                            <div className="space-y-2">
                                <Label>Notes</Label>
                                <textarea
                                    className="flex w-full rounded-xl border-2 border-slate-200 bg-white px-4 py-2 text-base shadow-sm transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 dark:border-slate-700 dark:bg-slate-900"
                                    rows={3}
                                    placeholder="Delivery instructions..."
                                    value={notes}
                                    onChange={(e) => setNotes(e.target.value)}
                                />
                            </div>

                            <div className="pt-4 border-t border-slate-100 dark:border-slate-800">
                                <div className="flex justify-between text-lg font-bold">
                                    <span>Total</span>
                                    <span className="text-indigo-600">{formatCurrency(subtotal)}</span>
                                </div>
                            </div>

                            <Button
                                className="w-full"
                                size="lg"
                                disabled={items.length === 0 || !selectedResellerId || isLoading}
                                onClick={handleSubmit}
                            >
                                <Save className="h-4 w-4 mr-2" />
                                {isLoading ? "Creating..." : "Create Order"}
                            </Button>
                        </CardContent>
                    </Card>
                </div>
            </div>
        </div>
    )
}
