"use client"

import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select"
import { Search, Filter, X } from "lucide-react"
import { useRouter, useSearchParams } from "next/navigation"
import { useState, useEffect } from "react"
import { useDebounce } from "@/hooks/use-debounce"
import { Card, CardContent } from "@/components/ui/card"

interface BookFiltersProps {
    categories: string[]
    publishers: { id: string, name: string }[]
}

export function BookFilters({ categories, publishers }: BookFiltersProps) {
    const router = useRouter()
    const searchParams = useSearchParams()

    // Initial state from URL
    const initialSearch = searchParams.get("q") || ""
    const initialSort = searchParams.get("sort") || "latest"
    const initialCategory = searchParams.get("category") || "all"
    const initialPublisher = searchParams.get("publisher") || "all"

    const [search, setSearch] = useState(initialSearch)
    const [sort, setSort] = useState(initialSort)
    const [category, setCategory] = useState(initialCategory)
    const [publisher, setPublisher] = useState(initialPublisher)
    const [isExpanded, setIsExpanded] = useState(false)

    const debouncedSearch = useDebounce(search, 500)

    // Update URL when filters change
    useEffect(() => {
        const params = new URLSearchParams(searchParams)

        if (debouncedSearch) params.set("q", debouncedSearch)
        else params.delete("q")

        if (sort !== "latest") params.set("sort", sort)
        else params.delete("sort")

        if (category !== "all") params.set("category", category)
        else params.delete("category")

        if (publisher !== "all") params.set("publisher", publisher)
        else params.delete("publisher")

        // Reset page on filter change
        params.delete("page")

        router.push(`?${params.toString()}`)
    }, [debouncedSearch, sort, category, publisher, router, searchParams])

    const clearFilters = () => {
        setSearch("")
        setSort("latest")
        setCategory("all")
        setPublisher("all")
    }

    const hasActiveFilters = search || sort !== "latest" || category !== "all" || publisher !== "all"

    return (
        <Card>
            <CardContent className="pt-6 space-y-4">
                <div className="flex flex-col md:flex-row gap-4">
                    {/* Search */}
                    <div className="relative flex-1">
                        <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                        <Input
                            placeholder="Search by title, ISBN, or author..."
                            className="pl-10"
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                        />
                    </div>

                    {/* Toggle Advanced Filters (Mobile) */}
                    <Button
                        variant="outline"
                        className="md:hidden"
                        onClick={() => setIsExpanded(!isExpanded)}
                    >
                        <Filter className="h-4 w-4 mr-2" />
                        Filters
                    </Button>

                    {/* Desktop Filters / Mobile Collapsible */}
                    <div className={`flex flex-col md:flex-row gap-4 ${isExpanded ? 'block' : 'hidden md:flex'}`}>
                        {/* Sort */}
                        <Select value={sort} onValueChange={setSort}>
                            <SelectTrigger className="w-[180px]">
                                <SelectValue placeholder="Sort by" />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="latest">Newest First</SelectItem>
                                <SelectItem value="oldest">Oldest First</SelectItem>
                                <SelectItem value="title_asc">Title (A-Z)</SelectItem>
                                <SelectItem value="title_desc">Title (Z-A)</SelectItem>
                                <SelectItem value="price_asc">Price (Low-High)</SelectItem>
                                <SelectItem value="price_desc">Price (High-Low)</SelectItem>
                            </SelectContent>
                        </Select>

                        {/* Category */}
                        <Select value={category} onValueChange={setCategory}>
                            <SelectTrigger className="w-[180px]">
                                <SelectValue placeholder="Category" />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="all">All Categories</SelectItem>
                                {categories.map((c) => (
                                    <SelectItem key={c} value={c}>{c}</SelectItem>
                                ))}
                            </SelectContent>
                        </Select>

                        {/* Publisher */}
                        <Select value={publisher} onValueChange={setPublisher}>
                            <SelectTrigger className="w-[180px]">
                                <SelectValue placeholder="Publisher" />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="all">All Publishers</SelectItem>
                                {publishers.map((p) => (
                                    <SelectItem key={p.id} value={p.id}>{p.name}</SelectItem>
                                ))}
                            </SelectContent>
                        </Select>

                        {hasActiveFilters && (
                            <Button variant="ghost" size="icon" onClick={clearFilters} title="Clear Filters">
                                <X className="h-4 w-4" />
                            </Button>
                        )}
                    </div>
                </div>
            </CardContent>
        </Card>
    )
}
