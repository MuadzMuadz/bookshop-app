"use client"

import { useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { ArrowLeft, Save, BookOpen } from "lucide-react"
import Link from "next/link"
import { useRouter } from "next/navigation"

export default function NewBookPage() {
    const router = useRouter()
    const [isLoading, setIsLoading] = useState(false)

    async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
        e.preventDefault()
        setIsLoading(true)

        const formData = new FormData(e.currentTarget)
        const data = {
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
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(data),
            })

            if (res.ok) {
                router.push("/dashboard/books")
                router.refresh()
            }
        } catch (error) {
            console.error("Failed to create book:", error)
        } finally {
            setIsLoading(false)
        }
    }

    return (
        <div className="space-y-6">
            {/* Page Header */}
            <div className="flex items-center gap-4">
                <Link href="/dashboard/books">
                    <Button variant="ghost" size="icon">
                        <ArrowLeft className="h-5 w-5" />
                    </Button>
                </Link>
                <div>
                    <h1 className="text-3xl font-bold bg-gradient-to-r from-slate-900 to-slate-700 bg-clip-text text-transparent dark:from-white dark:to-slate-300">
                        Add New Book
                    </h1>
                    <p className="text-slate-500 mt-1">
                        Add a new book to your catalog.
                    </p>
                </div>
            </div>

            <form onSubmit={handleSubmit}>
                <div className="grid gap-6 lg:grid-cols-2">
                    {/* Book Information */}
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
                                    placeholder="978-xxx-xxx-xxx-x"
                                    required
                                />
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="title">Title *</Label>
                                <Input
                                    id="title"
                                    name="title"
                                    placeholder="Book title"
                                    required
                                />
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="author">Author</Label>
                                <Input
                                    id="author"
                                    name="author"
                                    placeholder="Author name"
                                />
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="category">Category</Label>
                                <Select name="category">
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
                                    className="flex w-full rounded-xl border-2 border-slate-200 bg-white px-4 py-2 text-base shadow-sm transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:border-indigo-500 dark:border-slate-700 dark:bg-slate-900"
                                    placeholder="Book description..."
                                />
                            </div>
                        </CardContent>
                    </Card>

                    {/* Pricing */}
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
                                    placeholder="0"
                                    required
                                />
                                <p className="text-xs text-slate-500">Purchase price from supplier/publisher</p>
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="retailPrice">Retail Price (Rp) *</Label>
                                <Input
                                    id="retailPrice"
                                    name="retailPrice"
                                    type="number"
                                    placeholder="0"
                                    required
                                />
                                <p className="text-xs text-slate-500">Selling price for walk-in customers</p>
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="wholesalePrice">Wholesale Price (Rp) *</Label>
                                <Input
                                    id="wholesalePrice"
                                    name="wholesalePrice"
                                    type="number"
                                    placeholder="0"
                                    required
                                />
                                <p className="text-xs text-slate-500">Base price for resellers (before tier discounts)</p>
                            </div>
                        </CardContent>
                    </Card>
                </div>

                {/* Submit Button */}
                <div className="flex justify-end gap-3 mt-6">
                    <Link href="/dashboard/books">
                        <Button variant="outline" type="button">Cancel</Button>
                    </Link>
                    <Button type="submit" disabled={isLoading}>
                        <Save className="h-4 w-4 mr-2" />
                        {isLoading ? "Saving..." : "Save Book"}
                    </Button>
                </div>
            </form>
        </div>
    )
}
