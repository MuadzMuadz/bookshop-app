"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { cn } from "@/lib/utils"
import {
    LayoutDashboard,
    Package,
    ShoppingCart,
    Users,
    TrendingUp,
    Settings,
    BookOpen,
    Receipt,
    Truck,
    BarChart3,
    ClipboardList,
    LogOut,
} from "lucide-react"
import { ModeToggle } from "@/components/ui/mode-toggle"

const navigation = [
    {
        name: "Dashboard",
        href: "/dashboard",
        icon: LayoutDashboard,
    },
    {
        name: "Inventory",
        href: "/dashboard/inventory",
        icon: Package,
    },
    {
        name: "Books",
        href: "/dashboard/books",
        icon: BookOpen,
    },
    {
        name: "POS Retail",
        href: "/dashboard/pos",
        icon: ShoppingCart,
    },
    {
        name: "Wholesale",
        href: "/dashboard/wholesale",
        icon: Truck,
    },
    {
        name: "Resellers",
        href: "/dashboard/resellers",
        icon: Users,
    },
    {
        name: "Transactions",
        href: "/dashboard/transactions",
        icon: Receipt,
    },
    {
        name: "Stock Opname",
        href: "/dashboard/opname",
        icon: ClipboardList,
    },
    {
        name: "Reports",
        href: "/dashboard/reports",
        icon: BarChart3,
    },
    {
        name: "Owner View",
        href: "/dashboard/owner",
        icon: TrendingUp,
    },
]

interface SidebarProps extends React.HTMLAttributes<HTMLDivElement> { }

export function Sidebar({ className }: SidebarProps) {
    const pathname = usePathname()

    return (
        <aside className={cn("fixed left-0 top-0 z-40 h-screen w-64 border-r border-slate-200/50 bg-white/80 backdrop-blur-xl dark:border-slate-800 dark:bg-slate-950/80 hidden md:block", className)}>
            {/* Logo */}
            <div className="flex h-16 items-center gap-3 border-b border-slate-200/50 px-6 dark:border-slate-800">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-600 to-purple-600 shadow-lg shadow-indigo-500/25">
                    <BookOpen className="h-5 w-5 text-white" />
                </div>
                <div>
                    <h1 className="text-lg font-bold bg-gradient-to-r from-indigo-600 to-purple-600 bg-clip-text text-transparent">
                        BSMS
                    </h1>
                    <p className="text-xs text-slate-500">Barokah Sukses</p>
                </div>
                <div className="ml-auto">
                    <ModeToggle />
                </div>
            </div>

            {/* Navigation */}
            <nav className="flex flex-col gap-1 p-4">
                {navigation.map((item) => {
                    // Dashboard should only be active on exact match
                    const isActive = item.href === "/dashboard"
                        ? pathname === "/dashboard"
                        : pathname === item.href || pathname.startsWith(item.href + "/")
                    return (
                        <Link
                            key={item.name}
                            href={item.href}
                            className={cn(
                                "flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium transition-all duration-200",
                                isActive
                                    ? "bg-gradient-to-r from-indigo-600 to-purple-600 text-white shadow-lg shadow-indigo-500/25"
                                    : "text-slate-600 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-800"
                            )}
                        >
                            <item.icon className="h-5 w-5" />
                            {item.name}
                        </Link>
                    )
                })}
            </nav>

            {/* Bottom */}
            <div className="absolute bottom-0 left-0 right-0 border-t border-slate-200/50 p-4 dark:border-slate-800">
                <Link
                    href="/dashboard/settings"
                    className="flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium text-slate-600 transition-all duration-200 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-800"
                >
                    <Settings className="h-5 w-5" />
                    Settings
                </Link>
            </div>
        </aside>
    )
}