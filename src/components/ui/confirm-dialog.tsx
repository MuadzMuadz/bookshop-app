"use client"

import * as React from "react"
import { Modal, ModalHeader, ModalBody, ModalFooter } from "./modal"
import { Button } from "./button"
import { AlertTriangle, Trash2 } from "lucide-react"

interface ConfirmDialogProps {
    isOpen: boolean
    onClose: () => void
    onConfirm: () => void
    title: string
    message: string
    confirmText?: string
    cancelText?: string
    variant?: "danger" | "warning" | "default"
    isLoading?: boolean
}

export function ConfirmDialog({
    isOpen,
    onClose,
    onConfirm,
    title,
    message,
    confirmText = "Confirm",
    cancelText = "Cancel",
    variant = "default",
    isLoading = false,
}: ConfirmDialogProps) {
    return (
        <Modal isOpen={isOpen} onClose={onClose} className="max-w-md">
            <ModalBody>
                <div className="flex items-start gap-4">
                    {variant === "danger" && (
                        <div className="flex h-12 w-12 items-center justify-center rounded-full bg-red-100 dark:bg-red-900/30">
                            <Trash2 className="h-6 w-6 text-red-600" />
                        </div>
                    )}
                    {variant === "warning" && (
                        <div className="flex h-12 w-12 items-center justify-center rounded-full bg-amber-100 dark:bg-amber-900/30">
                            <AlertTriangle className="h-6 w-6 text-amber-600" />
                        </div>
                    )}
                    <div className="flex-1">
                        <h3 className="text-lg font-semibold text-slate-900 dark:text-white">{title}</h3>
                        <p className="mt-2 text-sm text-slate-500">{message}</p>
                    </div>
                </div>
            </ModalBody>
            <ModalFooter>
                <Button variant="outline" onClick={onClose} disabled={isLoading}>
                    {cancelText}
                </Button>
                <Button
                    variant={variant === "danger" ? "destructive" : "default"}
                    onClick={onConfirm}
                    disabled={isLoading}
                >
                    {isLoading ? "Processing..." : confirmText}
                </Button>
            </ModalFooter>
        </Modal>
    )
}
