"use client"

import { useState } from "react"
import { Select } from "@/components/ui/select"
import { useRouter } from "next/navigation"

interface StatusUpdaterProps {
    orderId: string
    currentStatus: string
}

export function OrderStatusUpdater({ orderId, currentStatus }: StatusUpdaterProps) {
    const router = useRouter()
    const [status, setStatus] = useState(currentStatus)
    const [isLoading, setIsLoading] = useState(false)

    const handleUpdate = async (newStatus: string) => {
        setStatus(newStatus)
        setIsLoading(true)

        try {
            const res = await fetch(`/api/wholesale/${orderId}/status`, {
                method: "PATCH",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ status: newStatus }),
            })

            if (res.ok) {
                router.refresh()
            }
        } catch (error) {
            console.error("Failed to update status", error)
        } finally {
            setIsLoading(false)
        }
    }

    return (
        <div className="flex items-center gap-2">
            <Select
                value={status}
                onChange={(e) => handleUpdate(e.target.value)}
                disabled={isLoading || status === 'delivered' || status === 'cancelled'}
            >
                <option value="pending">Pending</option>
                <option value="processing">Processing</option>
                <option value="shipped">Shipped</option>
                <option value="delivered">Delivered</option>
                <option value="cancelled">Cancelled</option>
            </Select>
        </div>
    )
}
