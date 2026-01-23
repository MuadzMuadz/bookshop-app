"use client"

import * as React from "react"
import { cn } from "@/lib/utils"

const Select = React.forwardRef<
    HTMLSelectElement,
    React.SelectHTMLAttributes<HTMLSelectElement>
>(({ className, children, ...props }, ref) => {
    return (
        <select
            ref={ref}
            className={cn(
                "flex h-11 w-full rounded-xl border-2 border-slate-200 bg-white px-4 py-2 text-base shadow-sm transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:border-indigo-500 disabled:cursor-not-allowed disabled:opacity-50 dark:border-slate-700 dark:bg-slate-900 appearance-none cursor-pointer",
                className
            )}
            {...props}
        >
            {children}
        </select>
    )
})
Select.displayName = "Select"

export { Select }
