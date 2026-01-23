"use client"

import Link from "next/link"
import { usePathname, useRouter } from "next/navigation"
import { cn } from "@/lib/utils"
import { useRole } from "@/lib/role-context"
import { UserRole, getRoleDisplayName } from "@/lib/roles"
import { createBrowserClient } from '@supabase/ssr'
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
    LucideIcon,
    LogOut,
    ChevronLeft,
    ChevronRight,
    HelpCircle
} from "lucide-react"
import { ModeToggle } from "@/components/ui/mode-toggle"
import { Badge } from "@/components/ui/badge"
import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import {
    Tooltip,
    TooltipContent,
    TooltipProvider,
    TooltipTrigger,
} from "@/components/ui/tooltip"

interface NavItem {
    name: string
    href: string
    icon: LucideIcon
    roles: UserRole[]
}

const navigation: NavItem[] = [
    {
        name: "Dashboard",
        href: "/dashboard",
        icon: LayoutDashboard,
        roles: ['owner', 'admin'],
    },
    {
        name: "Inventory",
        href: "/dashboard/inventory",
        icon: Package,
        roles: ['owner', 'admin', 'staff'],
    },
    {
        name: "Books",
        href: "/dashboard/books",
        icon: BookOpen,
        roles: ['owner', 'admin', 'staff'],
    },
    {
        name: "POS Retail",
        href: "/dashboard/pos",
        icon: ShoppingCart,
        roles: ['owner', 'admin', 'staff'],
    },
    {
        name: "Wholesale",
        href: "/dashboard/wholesale",
        icon: Truck,
        roles: ['owner', 'admin'],
    },
    {
        name: "Resellers",
        href: "/dashboard/resellers",
        icon: Users,
        roles: ['owner', 'admin'],
    },
    {
        name: "Transactions",
        href: "/dashboard/transactions",
        icon: Receipt,
        roles: ['owner', 'admin', 'staff'],
    },
    {
        name: "Stock Opname",
        href: "/dashboard/opname",
        icon: ClipboardList,
        roles: ['owner', 'admin', 'staff'],
    },
    {
        name: "Reports",
        href: "/dashboard/reports",
        icon: BarChart3,
        roles: ['owner', 'admin'],
    },
    {
        name: "Owner View",
        href: "/dashboard/owner",
        icon: TrendingUp,
        roles: ['owner'],
    },
    // Help removed from here to move to bottom
]

interface SidebarProps extends React.HTMLAttributes<HTMLDivElement> { }

export function Sidebar({ className }: SidebarProps) {
    const pathname = usePathname()
    const router = useRouter()
    const { role, isLoading } = useRole()
    const [isCollapsed, setIsCollapsed] = useState(false)
    const [isClient, setIsClient] = useState(false)

    useEffect(() => {
        setIsClient(true)
        const savedstate = localStorage.getItem("sidebarCollapsed")
        if (savedstate) {
            setIsCollapsed(JSON.parse(savedstate))
        }
    }, [])

    const toggleSidebar = () => {
        const newState = !isCollapsed
        setIsCollapsed(newState)
        localStorage.setItem("sidebarCollapsed", JSON.stringify(newState))
    }

    const handleSignOut = async () => {
        try {
            console.log("Signing out...")
            const supabase = createBrowserClient(
                process.env.NEXT_PUBLIC_SUPABASE_URL!,
                process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
            )
            const { error } = await supabase.auth.signOut()
            if (error) {
                console.error("Error signing out:", error)
            }
            console.log("Sign out successful, redirecting...")
            window.location.href = '/login'
        } catch (error) {
            console.error("Unexpected error during sign out:", error)
            window.location.href = '/login'
        }
    }

    const filteredNavigation = navigation.filter(item => item.roles.includes(role))
    const showSettings = role === 'owner'

    // Helper to render nav link
    const NavLink = ({ item, isActive, isBottom = false }: { item: NavItem | { name: string, href: string, icon: any }, isActive: boolean, isBottom?: boolean }) => (
        <TooltipProvider delayDuration={0}>
            <Tooltip>
                <TooltipTrigger asChild>
                    <Link
                        href={item.href}
                        className={cn(
                            "flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium transition-all duration-200",
                            isActive
                                ? "bg-gradient-to-r from-indigo-600 to-purple-600 text-white shadow-lg shadow-indigo-500/25"
                                : isBottom && isActive
                                    ? "bg-slate-100 text-slate-900 dark:bg-slate-800 dark:text-slate-100"
                                    : "text-slate-600 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-800",
                            isCollapsed && "justify-center px-2"
                        )}
                    >
                        <item.icon className={cn("h-5 w-5", isCollapsed ? "h-6 w-6" : "")} />
                        {!isCollapsed && <span>{item.name}</span>}
                    </Link>
                </TooltipTrigger>
                {isCollapsed && (
                    <TooltipContent side="right" className="font-medium">
                        {item.name}
                    </TooltipContent>
                )}
            </Tooltip>
        </TooltipProvider>
    )

    if (!isClient) return null // Prevent hydration mismatch

    return (
        <aside
            className={cn(
                "fixed left-0 top-0 z-40 h-screen border-r border-slate-200/50 bg-white/80 backdrop-blur-xl dark:border-slate-800 dark:bg-slate-950/80 hidden md:flex flex-col transition-all duration-300 ease-in-out",
                isCollapsed ? "w-20" : "w-64",
                className
            )}
        >
            {/* Logo & Toggle */}
            <div className={cn("flex h-16 items-center border-b border-slate-200/50 px-4 dark:border-slate-800 transition-all", isCollapsed ? "justify-center" : "justify-between")}>
                {!isCollapsed && (
                    <div className="flex items-center gap-3">
                        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-600 to-purple-600 shadow-lg shadow-indigo-500/25">
                            <BookOpen className="h-5 w-5 text-white" />
                        </div>
                        <div>
                            <h1 className="text-lg font-bold bg-gradient-to-r from-indigo-600 to-purple-600 bg-clip-text text-transparent">
                                BSMS
                            </h1>
                            <p className="text-xs text-slate-500">Barokah Sukses</p>
                        </div>
                    </div>
                )}
                {isCollapsed && (
                    <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-600 to-purple-600 shadow-lg shadow-indigo-500/25">
                        <BookOpen className="h-5 w-5 text-white" />
                    </div>
                )}

                <Button
                    variant="ghost"
                    size="icon"
                    className={cn("h-8 w-8 ml-auto", isCollapsed && "hidden group-hover:block absolute right-[-12px] top-6 z-50 bg-white border shadow-sm rounded-full h-6 w-6 p-0")} // Simplify for now
                    onClick={toggleSidebar}
                >
                    {isCollapsed ? <ChevronRight className="h-4 w-4" /> : <ChevronLeft className="h-4 w-4" />}
                </Button>

                {/* Floating toggle for collapsed state */}
                {isCollapsed && (
                    <button
                        onClick={toggleSidebar}
                        className="absolute -right-3 top-6 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-full p-1 hover:bg-slate-100 dark:hover:bg-slate-700 shadow-sm"
                    >
                        <ChevronRight className="h-3 w-3 text-slate-500" />
                    </button>
                )}
            </div>

            {/* Role Badge */}
            {!isCollapsed && (
                <div className="px-4 py-2 border-b border-slate-200/50 dark:border-slate-800">
                    {isLoading ? (
                        <div className="h-6 w-16 bg-slate-200 dark:bg-slate-700 rounded animate-pulse" />
                    ) : (
                        <Badge
                            variant={role === 'owner' ? 'default' : role === 'admin' ? 'secondary' : 'outline'}
                            className={cn(
                                "text-xs",
                                role === 'owner' && "bg-gradient-to-r from-amber-500 to-orange-500 text-white border-0",
                                role === 'admin' && "bg-indigo-100 text-indigo-700 dark:bg-indigo-900 dark:text-indigo-300"
                            )}
                        >
                            {getRoleDisplayName(role)}
                        </Badge>
                    )}
                </div>
            )}

            {/* Navigation */}
            <nav className="flex-1 flex flex-col gap-1 p-4 overflow-auto scrollbar-none">
                {filteredNavigation.map((item) => (
                    <NavLink
                        key={item.name}
                        item={item}
                        isActive={item.href === "/dashboard"
                            ? pathname === "/dashboard"
                            : pathname === item.href || pathname.startsWith(item.href + "/")}
                    />
                ))}
            </nav>

            {/* Bottom Section */}
            <div className="border-t border-slate-200/50 p-4 dark:border-slate-800 bg-white/50 backdrop-blur-sm dark:bg-slate-950/50 space-y-1">
                {!isCollapsed && <div className="ml-auto mb-2"><ModeToggle /></div>}
                {isCollapsed && <div className="flex justify-center mb-2"><ModeToggle /></div>}

                {/* Help Link - Now here */}
                <NavLink
                    item={{ name: "Help & Docs", href: "/dashboard/help", icon: HelpCircle }}
                    isActive={pathname === "/dashboard/help"}
                    isBottom={true}
                />

                {showSettings && (
                    <NavLink
                        item={{ name: "Settings", href: "/dashboard/settings", icon: Settings }}
                        isActive={pathname === "/dashboard/settings"}
                        isBottom={true}
                    />
                )}

                <TooltipProvider delayDuration={0}>
                    <Tooltip>
                        <TooltipTrigger asChild>
                            <button
                                onClick={handleSignOut}
                                className={cn(
                                    "flex w-full items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium text-red-600 transition-all duration-200 hover:bg-red-50 hover:text-red-700 dark:text-red-400 dark:hover:bg-red-950/30 dark:hover:text-red-300",
                                    isCollapsed && "justify-center px-2"
                                )}
                            >
                                <LogOut className={cn("h-5 w-5", isCollapsed ? "h-6 w-6" : "")} />
                                {!isCollapsed && <span>Log Out</span>}
                            </button>
                        </TooltipTrigger>
                        {isCollapsed && <TooltipContent side="right">Log Out</TooltipContent>}
                    </Tooltip>
                </TooltipProvider>
            </div>
        </aside>
    )
}