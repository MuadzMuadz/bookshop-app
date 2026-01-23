"use client"

import {
    Sheet,
    SheetContent,
    SheetTrigger,
} from "@/components/ui/sheet"
import { Button } from "@/components/ui/button"
import { Menu } from "lucide-react"
import { Sidebar } from "@/components/layout/sidebar" // We'll need to make Sidebar content reusable or just render Sidebar inside
import { useState } from "react"
import { usePathname } from "next/navigation"
import { useEffect } from "react"

export function MobileNav() {
    const [open, setOpen] = useState(false)
    const pathname = usePathname()

    // Close sheet when route changes
    useEffect(() => {
        setOpen(false)
    }, [pathname])

    return (
        <Sheet open={open} onOpenChange={setOpen}>
            <SheetTrigger asChild>
                <Button variant="ghost" size="icon" className="md:hidden">
                    <Menu className="h-5 w-5" />
                    <span className="sr-only">Toggle menu</span>
                </Button>
            </SheetTrigger>
            <SheetContent side="left" className="p-0 bg-transparent border-0 w-64">
                {/* Render existing Sidebar but without the fixed positioning constraints if possible.
            However, Sidebar component generally has 'fixed' class. 
            We might need to pass a prop 'mobile' to Sidebar or just render content similarly.
            Let's adjust Sidebar component to accept a className or simply put content here.
            Actually, it's better to refactor Sidebar to separate "SidebarContent" from the wrapper.
            For now, let's just reuse Sidebar and hope the fixed class doesn't break it inside Sheet (it might).
            
            Strategy: Update Sidebar to accept 'className' and override 'fixed' when regular. 
         */}
                <Sidebar className="!static !w-full !h-full !border-0 !block md:!block" />
            </SheetContent>
        </Sheet>
    )
}
