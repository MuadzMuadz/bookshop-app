"use client"

import { Sidebar } from "@/components/layout/sidebar"
import { Header } from "@/components/layout/header"
import { RoleProvider } from "@/lib/role-context"

export default function DashboardLayout({
    children,
}: {
    children: React.ReactNode
}) {
    return (
        <RoleProvider>
            <div className="min-h-screen bg-gradient-to-br from-slate-50 via-white to-indigo-50/30 dark:from-slate-950 dark:via-slate-900 dark:to-indigo-950/30">
                <Sidebar />
                <div className="md:ml-64">
                    <Header />
                    <main className="p-4 md:p-6">{children}</main>
                </div>
            </div>
        </RoleProvider>
    )
}
