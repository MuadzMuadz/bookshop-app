"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Edit, Trash2 } from "lucide-react"
import { ConfirmDialog } from "@/components/ui/confirm-dialog"
import { ProtectedAction } from "@/components/ui/protected-action"
import { useRouter } from "next/navigation"
import Link from "next/link"

interface BookActionsProps {
    bookId: string
    bookTitle: string
}

export function BookActions({ bookId, bookTitle }: BookActionsProps) {
    const router = useRouter()
    const [showDeleteDialog, setShowDeleteDialog] = useState(false)
    const [isDeleting, setIsDeleting] = useState(false)

    const handleDelete = async () => {
        setIsDeleting(true)
        try {
            const res = await fetch(`/api/books?id=${bookId}`, { method: "DELETE" })

            if (res.ok) {
                setShowDeleteDialog(false)
                router.refresh()
            }
        } catch (error) {
            console.error("Failed to delete book", error)
        } finally {
            setIsDeleting(false)
        }
    }

    return (
        <>
            <div className="flex justify-end gap-2">
                {/* Edit button - only for owner and admin */}
                <ProtectedAction feature="books" action="edit">
                    <Link href={`/dashboard/books/${bookId}/edit`}>
                        <Button variant="ghost" size="icon">
                            <Edit className="h-4 w-4" />
                        </Button>
                    </Link>
                </ProtectedAction>

                {/* Delete button - only for owner */}
                <ProtectedAction feature="books" action="delete">
                    <Button
                        variant="ghost"
                        size="icon"
                        className="text-red-500 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-950/30"
                        onClick={() => setShowDeleteDialog(true)}
                    >
                        <Trash2 className="h-4 w-4" />
                    </Button>
                </ProtectedAction>
            </div>

            <ConfirmDialog
                isOpen={showDeleteDialog}
                onClose={() => setShowDeleteDialog(false)}
                onConfirm={handleDelete}
                title="Delete Book"
                message={`Are you sure you want to delete "${bookTitle}"? This action cannot be undone.`}
                confirmText="Delete"
                variant="danger"
                isLoading={isDeleting}
            />
        </>
    )
}
