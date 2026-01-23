"use client"

import { useState, useEffect } from "react"
import { Toast, useToast } from "@/components/ui/toast"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { ConfirmDialog } from "@/components/ui/confirm-dialog"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import {
    ShoppingCart,
    Search,
    Plus,
    Minus,
    Trash2,
    CreditCard,
    Banknote,
    QrCode,
    Receipt,
    X
} from "lucide-react"
import { formatCurrency } from "@/lib/utils"

interface Book {
    id: string
    isbn: string
    title: string
    author: string | null
    retailPrice: number
    inventory: { totalQuantity: number } | null
}

interface CartItem {
    book: Book
    quantity: number
    price: number
}

export default function POSPage() {
    const { toast: toastState, showToast, hideToast } = useToast()
    const [books, setBooks] = useState<Book[]>([])
    const [cart, setCart] = useState<CartItem[]>([])
    const [searchQuery, setSearchQuery] = useState("")
    const [isLoading, setIsLoading] = useState(true)
    const [isProcessing, setIsProcessing] = useState(false)
    const [paymentMethod, setPaymentMethod] = useState<string>("cash")
    const [amountPaid, setAmountPaid] = useState<string>("")
    const [showConfirm, setShowConfirm] = useState(false)
    const [showQRIS, setShowQRIS] = useState(false)
    const [lastOrderId, setLastOrderId] = useState<string | null>(null)

    useEffect(() => {
        fetchBooks()
    }, [])

    async function fetchBooks() {
        try {
            const res = await fetch("/api/books")
            const data = await res.json()
            setBooks(data)
        } catch (error) {
            console.error("Failed to fetch books:", error)
        } finally {
            setIsLoading(false)
        }
    }

    const filteredBooks = books.filter(book =>
        book.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        book.isbn.includes(searchQuery) ||
        book.author?.toLowerCase().includes(searchQuery.toLowerCase())
    )

    const addToCart = (book: Book) => {
        const existing = cart.find(item => item.book.id === book.id)
        if (existing) {
            setCart(cart.map(item =>
                item.book.id === book.id
                    ? { ...item, quantity: item.quantity + 1 }
                    : item
            ))
        } else {
            setCart([...cart, { book, quantity: 1, price: Number(book.retailPrice) }])
        }
    }

    const updateQuantity = (bookId: string, delta: number) => {
        setCart(cart.map(item => {
            if (item.book.id === bookId) {
                const newQty = Math.max(1, item.quantity + delta)
                return { ...item, quantity: newQty }
            }
            return item
        }))
    }

    const removeFromCart = (bookId: string) => {
        setCart(cart.filter(item => item.book.id !== bookId))
    }

    const subtotal = cart.reduce((acc, item) => acc + (item.price * item.quantity), 0)
    const tax = 0 // No tax for books in Indonesia
    const total = subtotal + tax
    const change = amountPaid ? Math.max(0, parseFloat(amountPaid) - total) : 0

    async function handleCheckout() {
        if (cart.length === 0) return

        // For QRIS, show QR modal first
        if (paymentMethod === "qris") {
            setShowConfirm(false)
            setShowQRIS(true)
            return
        }

        setIsProcessing(true)
        showToast("Processing payment...", "info")

        try {
            const res = await fetch("/api/pos/checkout", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    items: cart.map(item => ({
                        bookId: item.book.id,
                        quantity: item.quantity,
                        unitPrice: item.price,
                    })),
                    paymentMethod,
                    amountPaid: parseFloat(amountPaid) || total,
                }),
            })

            if (res.ok) {
                const order = await res.json()
                // Clear cart and show success
                setCart([])
                setAmountPaid("")
                setShowConfirm(false)
                setLastOrderId(order.id)
                showToast("Transaction completed! Opening receipt...", "success")
                fetchBooks() // Refresh stock

                // Auto-open receipt in new window
                setTimeout(() => {
                    window.open(`/print/retail/${order.id}`, '_blank', 'width=400,height=600')
                }, 500)
            } else {
                showToast("Payment failed. Please try again.", "error")
            }
        } catch (error) {
            console.error("Checkout failed:", error)
            showToast("Failed to process transaction", "error")
        } finally {
            setIsProcessing(false)
        }
    }

    // Handle QRIS payment confirmation
    async function handleQRISConfirm() {
        setShowQRIS(false)
        setIsProcessing(true)
        showToast("Verifying QRIS payment...", "info")

        try {
            const res = await fetch("/api/pos/checkout", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    items: cart.map(item => ({
                        bookId: item.book.id,
                        quantity: item.quantity,
                        unitPrice: item.price,
                    })),
                    paymentMethod: "qris",
                    amountPaid: total,
                }),
            })

            if (res.ok) {
                const order = await res.json()
                setCart([])
                setAmountPaid("")
                setLastOrderId(order.id)
                showToast("QRIS payment verified! Opening receipt...", "success")
                fetchBooks()

                setTimeout(() => {
                    window.open(`/print/retail/${order.id}`, '_blank', 'width=400,height=600')
                }, 500)
            } else {
                showToast("QRIS verification failed", "error")
            }
        } catch (error) {
            showToast("QRIS payment failed", "error")
        } finally {
            setIsProcessing(false)
        }
    }

    return (
        <div className="flex flex-col lg:flex-row gap-6 h-auto lg:h-[calc(100vh-8rem)]">
            {/* Left: Product Selection */}
            <div className="flex-1 flex flex-col">
                <Card className="flex-1 flex flex-col">
                    <CardHeader className="pb-4">
                        <div className="flex items-center justify-between">
                            <CardTitle className="flex items-center gap-2">
                                <ShoppingCart className="h-5 w-5" />
                                POS Retail
                            </CardTitle>
                            <Badge variant="secondary">{filteredBooks.length} products</Badge>
                        </div>
                        <div className="relative mt-4">
                            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                            <Input
                                placeholder="Search by title, ISBN, or author..."
                                className="pl-10"
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                            />
                        </div>
                    </CardHeader>
                    <CardContent className="flex-1 overflow-auto">
                        {isLoading ? (
                            <div className="grid grid-cols-2 lg:grid-cols-3 gap-4">
                                {[1, 2, 3, 4, 5, 6].map(i => (
                                    <div key={i} className="h-32 bg-slate-100 rounded-xl animate-pulse" />
                                ))}
                            </div>
                        ) : filteredBooks.length === 0 ? (
                            <div className="text-center py-12 text-slate-500">
                                <ShoppingCart className="h-12 w-12 mx-auto mb-3 text-slate-300" />
                                <p>No products found</p>
                            </div>
                        ) : (
                            <div className="grid grid-cols-2 lg:grid-cols-3 gap-4">
                                {filteredBooks.map(book => (
                                    <button
                                        key={book.id}
                                        onClick={() => addToCart(book)}
                                        disabled={!book.inventory?.totalQuantity}
                                        className="p-4 rounded-xl border-2 border-slate-200 bg-white text-left transition-all duration-200 hover:border-indigo-500 hover:shadow-lg disabled:opacity-50 disabled:cursor-not-allowed dark:border-slate-700 dark:bg-slate-900"
                                    >
                                        <p className="font-medium text-sm line-clamp-2">{book.title}</p>
                                        <p className="text-xs text-slate-500 mt-1">{book.author || '-'}</p>
                                        <div className="flex items-center justify-between mt-3">
                                            <span className="font-bold text-indigo-600">
                                                {formatCurrency(Number(book.retailPrice))}
                                            </span>
                                            <Badge variant={book.inventory?.totalQuantity ? "success" : "destructive"} className="text-[10px]">
                                                Stock: {book.inventory?.totalQuantity || 0}
                                            </Badge>
                                        </div>
                                    </button>
                                ))}
                            </div>
                        )}
                    </CardContent>
                </Card>
            </div>

            {/* Right: Cart */}
            <div className="w-full lg:w-96 flex flex-col">
                <Card className="flex-1 flex flex-col">
                    <CardHeader className="pb-4">
                        <div className="flex items-center justify-between">
                            <CardTitle>Cart</CardTitle>
                            {cart.length > 0 && (
                                <Button variant="ghost" size="sm" onClick={() => setCart([])}>
                                    <X className="h-4 w-4 mr-1" />
                                    Clear
                                </Button>
                            )}
                        </div>
                    </CardHeader>
                    <CardContent className="flex-1 overflow-auto space-y-3">
                        {cart.length === 0 ? (
                            <div className="text-center py-12 text-slate-500">
                                <Receipt className="h-12 w-12 mx-auto mb-3 text-slate-300" />
                                <p>Cart is empty</p>
                                <p className="text-xs mt-1">Click products to add</p>
                            </div>
                        ) : (
                            cart.map(item => (
                                <div key={item.book.id} className="flex items-center gap-3 p-3 rounded-xl bg-slate-50 dark:bg-slate-900">
                                    <div className="flex-1 min-w-0">
                                        <p className="font-medium text-sm truncate">{item.book.title}</p>
                                        <p className="text-xs text-slate-500">{formatCurrency(item.price)}</p>
                                    </div>
                                    <div className="flex items-center gap-2">
                                        <Button
                                            variant="outline"
                                            size="icon"
                                            className="h-8 w-8"
                                            onClick={() => updateQuantity(item.book.id, -1)}
                                        >
                                            <Minus className="h-3 w-3" />
                                        </Button>
                                        <span className="w-8 text-center font-semibold">{item.quantity}</span>
                                        <Button
                                            variant="outline"
                                            size="icon"
                                            className="h-8 w-8"
                                            onClick={() => updateQuantity(item.book.id, 1)}
                                        >
                                            <Plus className="h-3 w-3" />
                                        </Button>
                                        <Button
                                            variant="ghost"
                                            size="icon"
                                            className="h-8 w-8 text-red-500"
                                            onClick={() => removeFromCart(item.book.id)}
                                        >
                                            <Trash2 className="h-3 w-3" />
                                        </Button>
                                    </div>
                                </div>
                            ))
                        )}
                    </CardContent>

                    {/* Checkout Section */}
                    <div className="border-t border-slate-200 p-4 space-y-4 dark:border-slate-800">
                        {/* Totals */}
                        <div className="space-y-2">
                            <div className="flex justify-between text-sm">
                                <span className="text-slate-500">Subtotal</span>
                                <span>{formatCurrency(subtotal)}</span>
                            </div>
                            <div className="flex justify-between text-lg font-bold">
                                <span>Total</span>
                                <span className="text-indigo-600">{formatCurrency(total)}</span>
                            </div>
                        </div>

                        {/* Payment Method */}
                        <div className="grid grid-cols-3 gap-2">
                            {[
                                { id: "cash", icon: Banknote, label: "Cash" },
                                { id: "card", icon: CreditCard, label: "Card" },
                                { id: "qris", icon: QrCode, label: "QRIS" },
                            ].map(method => (
                                <button
                                    key={method.id}
                                    onClick={() => setPaymentMethod(method.id)}
                                    className={`p-3 rounded-xl border-2 transition-all ${paymentMethod === method.id
                                        ? "border-indigo-500 bg-indigo-50 dark:bg-indigo-950"
                                        : "border-slate-200 dark:border-slate-700"
                                        }`}
                                >
                                    <method.icon className={`h-5 w-5 mx-auto ${paymentMethod === method.id ? "text-indigo-600" : "text-slate-400"
                                        }`} />
                                    <p className="text-xs mt-1 font-medium">{method.label}</p>
                                </button>
                            ))}
                        </div>

                        {/* Amount Paid (for cash) */}
                        {paymentMethod === "cash" && (
                            <div className="space-y-2">
                                <label className="text-sm font-medium">Amount Paid</label>
                                <Input
                                    type="number"
                                    placeholder="0"
                                    value={amountPaid}
                                    onChange={(e) => setAmountPaid(e.target.value)}
                                />
                                {parseFloat(amountPaid) >= total && (
                                    <div className="flex justify-between text-sm font-semibold text-emerald-600">
                                        <span>Change</span>
                                        <span>{formatCurrency(change)}</span>
                                    </div>
                                )}
                            </div>
                        )}

                        {/* Checkout Button */}
                        <Button
                            className="w-full"
                            size="lg"
                            disabled={
                                cart.length === 0 ||
                                isProcessing ||
                                (paymentMethod === 'cash' && (parseFloat(amountPaid || '0') < total))
                            }
                            onClick={() => setShowConfirm(true)}
                        >
                            {isProcessing ? "Processing..." : `Pay ${formatCurrency(total)}`}
                        </Button>
                    </div>
                </Card>
            </div>
            <ConfirmDialog
                isOpen={showConfirm}
                onClose={() => setShowConfirm(false)}
                onConfirm={handleCheckout}
                title="Confirm Payment"
                message={`Process payment of ${formatCurrency(total)} using ${paymentMethod.toUpperCase()}?`}
                confirmText={isProcessing ? "Processing..." : "Confirm Pay"}
                isLoading={isProcessing}
            />

            {/* QRIS Payment Modal */}
            {showQRIS && (
                <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
                    <div className="bg-white dark:bg-slate-900 rounded-2xl p-6 max-w-sm w-full mx-4 shadow-2xl">
                        <div className="text-center">
                            <h3 className="text-xl font-bold mb-2">Scan QRIS to Pay</h3>
                            <p className="text-slate-500 text-sm mb-4">Total: {formatCurrency(total)}</p>

                            {/* QR Code Placeholder - In production, generate real QR */}
                            <div className="bg-white p-4 rounded-xl inline-block mb-4">
                                <div className="w-48 h-48 bg-gradient-to-br from-slate-800 to-slate-900 rounded-lg flex items-center justify-center relative">
                                    <QrCode className="w-32 h-32 text-white" />
                                    <div className="absolute inset-0 flex items-center justify-center">
                                        <div className="w-12 h-12 bg-white rounded-lg flex items-center justify-center">
                                            <span className="text-xs font-bold text-slate-900">QRIS</span>
                                        </div>
                                    </div>
                                </div>
                            </div>

                            <p className="text-xs text-slate-500 mb-4">
                                Scan QR code dengan aplikasi e-wallet atau mobile banking
                            </p>

                            <div className="flex gap-3">
                                <Button
                                    variant="outline"
                                    className="flex-1"
                                    onClick={() => setShowQRIS(false)}
                                >
                                    Cancel
                                </Button>
                                <Button
                                    className="flex-1"
                                    onClick={handleQRISConfirm}
                                    disabled={isProcessing}
                                >
                                    {isProcessing ? "Verifying..." : "Payment Done"}
                                </Button>
                            </div>
                        </div>
                    </div>
                </div>
            )}

            {/* Toast Notification */}
            <Toast
                message={toastState.message}
                type={toastState.type}
                isVisible={toastState.isVisible}
                onClose={hideToast}
            />
        </div>
    )
}
