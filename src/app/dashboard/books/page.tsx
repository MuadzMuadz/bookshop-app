import { prisma } from "@/lib/prisma"
export const dynamic = "force-dynamic"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/components/ui/table"
import { Plus, BookOpen } from "lucide-react"
import { formatCurrency } from "@/lib/utils"
import Link from "next/link"
import { BookActions } from "@/components/dashboard/book-actions"
import { BookFilters } from "@/components/dashboard/book-filters"
import { Prisma } from "@prisma/client"

interface BooksPageProps {
    searchParams: { [key: string]: string | string[] | undefined }
}

async function getBooks(searchParams: { [key: string]: string | string[] | undefined }) {
    const q = typeof searchParams.q === 'string' ? searchParams.q : undefined
    const sort = typeof searchParams.sort === 'string' ? searchParams.sort : 'latest'
    const category = typeof searchParams.category === 'string' && searchParams.category !== 'all' ? searchParams.category : undefined
    const publisherId = typeof searchParams.publisher === 'string' && searchParams.publisher !== 'all' ? searchParams.publisher : undefined

    const where: Prisma.BookWhereInput = {
        AND: [
            q ? {
                OR: [
                    { title: { contains: q, mode: 'insensitive' } },
                    { isbn: { contains: q, mode: 'insensitive' } },
                    { author: { contains: q, mode: 'insensitive' } },
                ]
            } : {},
            category ? { category: { equals: category } } : {},
            publisherId ? { publisherId: { equals: publisherId } } : {}
        ]
    }

    let orderBy: Prisma.BookOrderByWithRelationInput = { createdAt: 'desc' }

    switch (sort) {
        case 'oldest': orderBy = { createdAt: 'asc' }; break;
        case 'title_asc': orderBy = { title: 'asc' }; break;
        case 'title_desc': orderBy = { title: 'desc' }; break;
        case 'price_asc': orderBy = { retailPrice: 'asc' }; break;
        case 'price_desc': orderBy = { retailPrice: 'desc' }; break;
        default: orderBy = { createdAt: 'desc' };
    }

    const books = await prisma.book.findMany({
        where,
        orderBy,
        include: {
            publisher: true,
            inventory: true,
        },
    })
    return books
}

async function getFilterOptions() {
    const [categoriesResult, publishers] = await Promise.all([
        prisma.book.findMany({
            select: { category: true },
            distinct: ['category'],
            where: { category: { not: null } }
        }),
        prisma.publisher.findMany({
            orderBy: { name: 'asc' }
        })
    ])

    const categories = categoriesResult
        .map(c => c.category)
        .filter((c): c is string => c !== null)
        .sort()

    return { categories, publishers }
}

export default async function BooksPage({ searchParams }: BooksPageProps) {
    const [books, { categories, publishers }] = await Promise.all([
        getBooks(searchParams),
        getFilterOptions()
    ])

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

            {/* Filter Component */}
            <BookFilters categories={categories} publishers={publishers} />

            {/* Books Table */}
            <Card>
                <CardContent className="pt-6">
                    {books.length === 0 ? (
                        <div className="text-center py-12">
                            <BookOpen className="h-16 w-16 mx-auto text-slate-300 mb-4" />
                            <h3 className="text-lg font-semibold text-slate-600">No books found</h3>
                            <p className="text-slate-500 mb-4">Try adjusting your filters or search query.</p>
                            <Link href="/dashboard/books/new">
                                <Button variant="outline">
                                    <Plus className="h-4 w-4 mr-2" />
                                    Add New Book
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
