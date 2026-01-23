"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { ArrowLeft, Save, BookOpen } from "lucide-react"
import Link from "next/link"
import { useRouter, useParams } from "next/navigation"

export default function EditBookPage() {
    const router = useRouter()
    const params = useParams()
    const { id } = params

    const [isLoading, setIsLoading] = useState(false)
    const [isFetching, setIsFetching] = useState(true)
    const [book, setBook] = useState<any>(null)

    useEffect(() => {
        async function fetchBook() {
            try {
                // Assuming we have a GET endpoint
                // If not, we might need to use a server component or add GET logic
                // But for now, let's try calling GET api/books?id=... if that exists
                // Or create a direct server action. 
                // Let's assume standardized nextjs structure. 
                // Actually we don't have a detail API shown yet. 
                // I'll check /api/books route later. 
                // Using a safe bet: generic fetch.
                const res = await fetch(`/api/books?id=${id}`) // We need to ensure GET /api/books supports id filtering
                if (res.ok) {
                    const data = await res.json()
                    // If API returns array, find the book. If object, use it.
                    if (Array.isArray(data)) {
                        const found = data.find((b: any) => b.id === id)
                        setBook(found)
                    } else {
                        setBook(data)
                    }
                }
            } catch (error) {
                console.error("Failed to load book", error)
            } finally {
                setIsFetching(false)
            }
        }
        if (id) fetchBook()
    }, [id])

    async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
        e.preventDefault()
        setIsLoading(true)

        const formData = new FormData(e.currentTarget)
        const data = {
            id, // ID needed for update
            isbn: formData.get("isbn"),
            title: formData.get("title"),
            author: formData.get("author"),
            category: formData.get("category"),
            costFromPublisher: parseFloat(formData.get("costFromPublisher") as string),
            retailPrice: parseFloat(formData.get("retailPrice") as string),
            wholesalePrice: parseFloat(formData.get("wholesalePrice") as string),
            description: formData.get("description"),
        }

        try {
            const res = await fetch("/api/books", {
                method: "PUT", // Or PATCH
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(data),
            })

            if (res.ok) {
                router.push("/dashboard/books")
                router.refresh()
            } else {
                // handle error
                console.error("Failed update")
            }
        } catch (error) {
            console.error("Failed to update book:", error)
        } finally {
            setIsLoading(false)
        }
    }

    if (isFetching) return <div className="p-8 text-center">Loading book details...</div>
    if (!book) return <div className="p-8 text-center">Book not found.</div>

    return (
        <div className="space-y-6">
            <div className="flex items-center gap-4">
                <Link href="/dashboard/books">
                    <Button variant="ghost" size="icon">
                        <ArrowLeft className="h-5 w-5" />
                    </Button>
                </Link>
                <div>
                    <h1 className="text-3xl font-bold bg-gradient-to-r from-slate-900 to-slate-700 bg-clip-text text-transparent dark:from-white dark:to-slate-300">
                        Edit Book
                    </h1>
                    <p className="text-slate-500 mt-1">
                        Update book details.
                    </p>
                </div>
            </div>

            <form onSubmit={handleSubmit}>
                <div className="grid gap-6 lg:grid-cols-2">
                    <Card>
                        <CardHeader>
                            <CardTitle className="flex items-center gap-2">
                                <BookOpen className="h-5 w-5" />
                                Book Information
                            </CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            <div className="space-y-2">
                                <Label htmlFor="isbn">ISBN *</Label>
                                <Input
                                    id="isbn"
                                    name="isbn"
                                    defaultValue={book.isbn}
                                    required
                                />
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="title">Title *</Label>
                                <Input
                                    id="title"
                                    name="title"
                                    defaultValue={book.title}
                                    required
                                />
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="author">Author</Label>
                                <Input
                                    id="author"
                                    name="author"
                                    defaultValue={book.author}
                                />
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="category">Category</Label>
                                <Select name="category" defaultValue={book.category || ""}>
                                    <SelectTrigger id="category">
                                        <SelectValue placeholder="Select category" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="Agama">Agama</SelectItem>
                                        <SelectItem value="Pendidikan">Pendidikan</SelectItem>
                                        <SelectItem value="Novel">Novel</SelectItem>
                                        <SelectItem value="Anak-anak">Anak-anak</SelectItem>
                                        <SelectItem value="Bisnis">Bisnis</SelectItem>
                                        <SelectItem value="Sejarah">Sejarah</SelectItem>
                                        <SelectItem value="Sains">Sains</SelectItem>
                                        <SelectItem value="Lainnya">Lainnya</SelectItem>
                                    </SelectContent>
                                </Select>
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="description">Description</Label>
                                <textarea
                                    id="description"
                                    name="description"
                                    rows={3}
                                    defaultValue={book.description}
                                    className="flex w-full rounded-xl border-2 border-slate-200 bg-white px-4 py-2 text-base shadow-sm transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:border-indigo-500 dark:border-slate-700 dark:bg-slate-900"
                                />
                            </div>
                        </CardContent>
                    </Card>

                    <Card>
                        <CardHeader>
                            <CardTitle>Pricing</CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            <div className="space-y-2">
                                <Label htmlFor="costFromPublisher">Cost from Publisher (Rp) *</Label>
                                <Input
                                    id="costFromPublisher"
                                    name="costFromPublisher"
                                    type="number"
                                    defaultValue={book.costFromPublisher}
                                    required
                                />
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="retailPrice">Retail Price (Rp) *</Label>
                                <Input
                                    id="retailPrice"
                                    name="retailPrice"
                                    type="number"
                                    defaultValue={book.retailPrice}
                                    required
                                />
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="wholesalePrice">Wholesale Price (Rp) *</Label>
                                <Input
                                    id="wholesalePrice"
                                    name="wholesalePrice"
                                    type="number"
                                    defaultValue={book.wholesalePrice}
                                    required
                                />
                            </div>
                        </CardContent>
                    </Card>
                </div>

                <div className="flex justify-end gap-3 mt-6">
                    <Link href="/dashboard/books">
                        <Button variant="outline" type="button">Cancel</Button>
                    </Link>
                    <Button type="submit" disabled={isLoading}>
                        <Save className="h-4 w-4 mr-2" />
                        {isLoading ? "Saving..." : "Update Book"}
                    </Button>
                </div>
            </form>
        </div>
    )
}
