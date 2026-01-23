import * as React from "react"
import { cva, type VariantProps } from "class-variance-authority"
import { cn } from "@/lib/utils"

const badgeVariants = cva(
    "inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold transition-colors focus:outline-none focus:ring-2 focus:ring-slate-950 focus:ring-offset-2 dark:focus:ring-slate-300",
    {
        variants: {
            variant: {
                default:
                    "border-transparent bg-gradient-to-r from-indigo-600 to-purple-600 text-white shadow-sm",
                secondary:
                    "border-transparent bg-slate-100 text-slate-900 dark:bg-slate-800 dark:text-slate-50",
                destructive:
                    "border-transparent bg-gradient-to-r from-red-500 to-rose-500 text-white shadow-sm",
                success:
                    "border-transparent bg-gradient-to-r from-emerald-500 to-teal-500 text-white shadow-sm",
                warning:
                    "border-transparent bg-gradient-to-r from-amber-500 to-orange-500 text-white shadow-sm",
                outline: "border-slate-200 text-slate-950 dark:border-slate-700 dark:text-slate-50",
            },
        },
        defaultVariants: {
            variant: "default",
        },
    }
)

export interface BadgeProps
    extends React.HTMLAttributes<HTMLDivElement>,
    VariantProps<typeof badgeVariants> { }

function Badge({ className, variant, ...props }: BadgeProps) {
    return (
        <div className={cn(badgeVariants({ variant }), className)} {...props} />
    )
}

export { Badge, badgeVariants }
