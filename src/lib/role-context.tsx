"use client"

import { createContext, useContext, useState, useEffect, ReactNode } from 'react'
import { createBrowserClient } from '@supabase/ssr'
import { UserRole, hasPermission, RolePermissions, Permission } from './roles'

interface RoleContextType {
    role: UserRole
    userId: string | null
    userEmail: string | null
    userName: string | null
    isLoading: boolean
    hasPermission: (feature: keyof RolePermissions, action: keyof Permission) => boolean
    setRole: (role: UserRole) => void
}

const RoleContext = createContext<RoleContextType | undefined>(undefined)

export function RoleProvider({ children }: { children: ReactNode }) {
    const [role, setRole] = useState<UserRole>('staff')
    const [userId, setUserId] = useState<string | null>(null)
    const [userEmail, setUserEmail] = useState<string | null>(null)
    const [userName, setUserName] = useState<string | null>(null)
    const [isLoading, setIsLoading] = useState(true)

    useEffect(() => {
        const supabase = createBrowserClient(
            process.env.NEXT_PUBLIC_SUPABASE_URL!,
            process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
        )

        async function fetchUserRole() {
            try {
                const { data: { user } } = await supabase.auth.getUser()

                if (user) {
                    setUserId(user.id)
                    setUserEmail(user.email || null)
                    setUserName(user.user_metadata?.name || user.email?.split('@')[0] || 'User')

                    // Get role from user_metadata (set during signup or by admin)
                    const userRole = user.user_metadata?.role as UserRole
                    if (userRole && ['owner', 'admin', 'staff'].includes(userRole)) {
                        setRole(userRole)
                    } else {
                        // Default role if not set
                        setRole('staff')
                    }
                }
            } catch (error) {
                console.error('Failed to fetch user role:', error)
            } finally {
                setIsLoading(false)
            }
        }

        fetchUserRole()

        // Listen for auth changes
        const { data: { subscription } } = supabase.auth.onAuthStateChange(
            async (event, session) => {
                if (session?.user) {
                    setUserId(session.user.id)
                    setUserEmail(session.user.email || null)
                    setUserName(session.user.user_metadata?.name || session.user.email?.split('@')[0] || 'User')
                    const userRole = session.user.user_metadata?.role as UserRole
                    if (userRole && ['owner', 'admin', 'staff'].includes(userRole)) {
                        setRole(userRole)
                    }
                } else {
                    setUserId(null)
                    setUserEmail(null)
                    setUserName(null)
                    setRole('staff')
                }
            }
        )

        return () => {
            subscription.unsubscribe()
        }
    }, [])

    const checkPermission = (feature: keyof RolePermissions, action: keyof Permission): boolean => {
        return hasPermission(role, feature, action)
    }

    return (
        <RoleContext.Provider
            value={{
                role,
                userId,
                userEmail,
                userName,
                isLoading,
                hasPermission: checkPermission,
                setRole,
            }}
        >
            {children}
        </RoleContext.Provider>
    )
}

export function useRole() {
    const context = useContext(RoleContext)
    if (context === undefined) {
        throw new Error('useRole must be used within a RoleProvider')
    }
    return context
}
