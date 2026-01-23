"use client"

import * as React from "react"
import { cn } from "@/lib/utils"
import { AlertCircle, CheckCircle, XCircle, Info } from "lucide-react"

interface ToastProps {
    message: string
    type?: "success" | "error" | "warning" | "info"
    isVisible: boolean
    onClose: () => void
}

const icons = {
    success: CheckCircle,
    error: XCircle,
    warning: AlertCircle,
    info: Info,
}

const styles = {
    success: "bg-emerald-50 border-emerald-200 text-emerald-800 dark:bg-emerald-950 dark:border-emerald-800 dark:text-emerald-200",
    error: "bg-red-50 border-red-200 text-red-800 dark:bg-red-950 dark:border-red-800 dark:text-red-200",
    warning: "bg-amber-50 border-amber-200 text-amber-800 dark:bg-amber-950 dark:border-amber-800 dark:text-amber-200",
    info: "bg-blue-50 border-blue-200 text-blue-800 dark:bg-blue-950 dark:border-blue-800 dark:text-blue-200",
}

export function Toast({ message, type = "info", isVisible, onClose }: ToastProps) {
    const Icon = icons[type]

    React.useEffect(() => {
        if (isVisible) {
            const timer = setTimeout(onClose, 4000)
            return () => clearTimeout(timer)
        }
    }, [isVisible, onClose])

    if (!isVisible) return null

    return (
        <div className="fixed bottom-6 right-6 z-50 animate-in slide-in-from-bottom-5 duration-300">
            <div className={cn(
                "flex items-center gap-3 rounded-xl border px-4 py-3 shadow-lg",
                styles[type]
            )}>
                <Icon className="h-5 w-5 flex-shrink-0" />
                <p className="text-sm font-medium">{message}</p>
                <button onClick={onClose} className="ml-2 hover:opacity-70">
                    <XCircle className="h-4 w-4" />
                </button>
            </div>
        </div>
    )
}

// Toast hook for easy usage
export function useToast() {
    const [toast, setToast] = React.useState<{
        message: string
        type: "success" | "error" | "warning" | "info"
        isVisible: boolean
    }>({
        message: "",
        type: "info",
        isVisible: false,
    })

    const showToast = (message: string, type: "success" | "error" | "warning" | "info" = "info") => {
        setToast({ message, type, isVisible: true })
    }

    const hideToast = () => {
        setToast(prev => ({ ...prev, isVisible: false }))
    }

    return { toast, showToast, hideToast }
}
