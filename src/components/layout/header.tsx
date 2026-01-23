"use client"

import { Bell, Search, User, Moon, Sun } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { useTheme } from "next-themes"
import { useEffect, useState } from "react"
import { MobileNav } from "@/components/layout/mobile-nav"
import { createBrowserClient } from '@supabase/ssr'
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuLabel,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import Link from "next/link"

import { useRole } from "@/lib/role-context"
import { getRoleDisplayName } from "@/lib/roles"

export function Header() {
    const { theme, setTheme } = useTheme()
    const [mounted, setMounted] = useState(false)
    const { userName, role, isLoading } = useRole()

    // Only render theme toggle after mounting to avoid hydration mismatch
    useEffect(() => {
        setMounted(true)
    }, [])

    const toggleTheme = () => {
        setTheme(theme === "dark" ? "light" : "dark")
    }

    const handleSignOut = async () => {
        try {
            console.log("Signing out from header...")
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
            console.error("Unexpected error during header sign out:", error)
            window.location.href = '/login'
        }
    }

    return (
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-slate-200/50 bg-white/80 px-6 backdrop-blur-xl dark:border-slate-800 dark:bg-slate-950/80">
            {/* Mobile Nav */}
            <MobileNav />

            {/* Search */}
            <div className="relative w-full max-w-md hidden md:block">
                <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <Input
                    placeholder="Search books, orders, resellers..."
                    className="pl-10 bg-slate-50/50 border-slate-200 dark:bg-slate-900/50"
                />
            </div>

            {/* Actions */}
            <div className="flex items-center gap-2">
                <Button variant="ghost" size="icon" onClick={toggleTheme}>
                    {mounted ? (
                        theme === "dark" ? <Sun className="h-5 w-5" /> : <Moon className="h-5 w-5" />
                    ) : (
                        <Moon className="h-5 w-5" />
                    )}
                </Button>

                <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                        <Button variant="ghost" size="icon" className="relative">
                            <Bell className="h-5 w-5" />
                            <span className="absolute -right-1 -top-1 flex h-5 w-5 items-center justify-center rounded-full bg-gradient-to-r from-red-500 to-rose-500 text-[10px] font-bold text-white">
                                3
                            </span>
                        </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end" className="w-80">
                        <DropdownMenuLabel>Notifications</DropdownMenuLabel>
                        <DropdownMenuSeparator />
                        <div className="flex flex-col gap-1 p-2">
                            <div className="p-2 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-md cursor-pointer transition-colors">
                                <p className="text-sm font-medium">New Order #WS-001</p>
                                <p className="text-xs text-slate-500">Received from Toko Berkah</p>
                            </div>
                            <div className="p-2 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-md cursor-pointer transition-colors">
                                <p className="text-sm font-medium">Low Stock Alert</p>
                                <p className="text-xs text-slate-500">Laskar Pelangi is below 10 units</p>
                            </div>
                            <div className="p-2 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-md cursor-pointer transition-colors">
                                <p className="text-sm font-medium">System Update</p>
                                <p className="text-xs text-slate-500">Dashboard updated successfully</p>
                            </div>
                        </div>
                    </DropdownMenuContent>
                </DropdownMenu>

                <div className="ml-2 flex items-center gap-3 border-l border-slate-200 pl-4 dark:border-slate-700">
                    <div className="text-right hidden sm:block">
                        {isLoading ? (
                            <div className="h-8 w-24 bg-slate-200 dark:bg-slate-800 rounded animate-pulse" />
                        ) : (
                            <>
                                <p className="text-sm font-semibold text-slate-700 dark:text-slate-200">{userName}</p>
                                <p className="text-xs text-slate-500">{getRoleDisplayName(role)}</p>
                            </>
                        )}
                    </div>

                    <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-gradient-to-br from-indigo-600 to-purple-600 text-white shadow-lg shadow-indigo-500/25 cursor-pointer hover:scale-105 transition-transform">
                                <User className="h-5 w-5" />
                            </div>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                            <DropdownMenuLabel>My Account</DropdownMenuLabel>
                            <DropdownMenuSeparator />
                            <Link href="/dashboard/profile">
                                <DropdownMenuItem>Profile</DropdownMenuItem>
                            </Link>
                            <Link href="/dashboard/settings">
                                <DropdownMenuItem>Settings</DropdownMenuItem>
                            </Link>
                            <DropdownMenuSeparator />
                            <DropdownMenuItem
                                className="text-red-600 cursor-pointer"
                                onClick={handleSignOut}
                            >
                                Logout
                            </DropdownMenuItem>
                        </DropdownMenuContent>
                    </DropdownMenu>
                </div>
            </div>
        </header>
    )
}
