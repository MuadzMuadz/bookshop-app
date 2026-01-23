import { prisma } from "@/lib/prisma"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/components/ui/table"
import { Plus, Search, Filter, BookOpen } from "lucide-react"
import { formatCurrency } from "@/lib/utils"
import Link from "next/link"
import { BookActions } from "@/components/dashboard/book-actions"

async function getBooks() {
    const books = await prisma.book.findMany({
        include: {
            publisher: true,
            inventory: true,
        },
        orderBy: { createdAt: 'desc' }
    })
    return books
}

export default async function BooksPage() {
    const books = await getBooks()

    return (
        <div className="space-y-6">
            {/* Page Header */}
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-3xl font-bold bg-gradient-to-r from-slate-900 to-slate-700 bg-clip-text text-transparent dark:from-white dark:to-slate-300">
                        Books
                    </h1>
                    <p className="text-slate-500 mt-1">
                        Manage your book catalog and pricing.
                    </p>
                </div>
                <Link href="/dashboard/books/new">
                    <Button>
                        <Plus className="h-4 w-4 mr-2" />
                        Add Book
                    </Button>
                </Link>
            </div>

            {/* Search and Filter */}
            <Card>
                <CardContent className="pt-6">
                    <div className="flex gap-4">
                        <div className="relative flex-1">
                            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                            <Input placeholder="Search by title, ISBN, or author..." className="pl-10" />
                        </div>
                        <Button variant="outline">
                            <Filter className="h-4 w-4 mr-2" />
                            Filter
                        </Button>
                    </div>
                </CardContent>
            </Card>

            {/* Books Table */}
            <Card>
                <CardContent className="pt-6">
                    {books.length === 0 ? (
                        <div className="text-center py-12">
                            <BookOpen className="h-16 w-16 mx-auto text-slate-300 mb-4" />
                            <h3 className="text-lg font-semibold text-slate-600">No books yet</h3>
                            <p className="text-slate-500 mb-4">Start by adding your first book to the catalog.</p>
                            <Link href="/dashboard/books/new">
                                <Button>
                                    <Plus className="h-4 w-4 mr-2" />
                                    Add First Book
                                </Button>
                            </Link>
                        </div>
                    ) : (
                        <Table>
                            <TableHeader>
                                <TableRow>
                                    <TableHead>Book</TableHead>
                                    <TableHead>ISBN</TableHead>
                                    <TableHead>Category</TableHead>
                                    <TableHead>Publisher</TableHead>
                                    <TableHead className="text-right">Retail Price</TableHead>
                                    <TableHead className="text-right">Wholesale</TableHead>
                                    <TableHead className="text-center">Stock</TableHead>
                                    <TableHead className="text-right">Actions</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {books.map((book) => (
                                    <TableRow key={book.id}>
                                        <TableCell>
                                            <div>
                                                <p className="font-medium">{book.title}</p>
                                                <p className="text-xs text-slate-500">{book.author || '-'}</p>
                                            </div>
                                        </TableCell>
                                        <TableCell className="font-mono text-sm">{book.isbn}</TableCell>
                                        <TableCell>
                                            <Badge variant="secondary">{book.category || 'Uncategorized'}</Badge>
                                        </TableCell>
                                        <TableCell className="text-sm">{book.publisher?.name || '-'}</TableCell>
                                        <TableCell className="text-right font-medium">
                                            {formatCurrency(Number(book.retailPrice))}
                                        </TableCell>
                                        <TableCell className="text-right text-slate-600">
                                            {formatCurrency(Number(book.wholesalePrice))}
                                        </TableCell>
                                        <TableCell className="text-center">
                                            <Badge variant={book.inventory?.totalQuantity ? "success" : "destructive"}>
                                                {book.inventory?.totalQuantity || 0}
                                            </Badge>
                                        </TableCell>
                                        <TableCell className="text-right">
                                            <BookActions bookId={book.id} bookTitle={book.title} />
                                        </TableCell>
                                    </TableRow>
                                ))}
                            </TableBody>
                        </Table>
                    )}
                </CardContent>
            </Card>
        </div>
    )
}
