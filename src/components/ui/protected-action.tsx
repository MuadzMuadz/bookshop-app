"use client"

import { ReactNode } from 'react'
import { useRole } from '@/lib/role-context'
import { RolePermissions, Permission, UserRole } from '@/lib/roles'

interface ProtectedActionProps {
    children: ReactNode
    feature: keyof RolePermissions
    action: keyof Permission
    fallback?: ReactNode
    roles?: UserRole[]
}

/**
 * Component to conditionally render children based on user permissions.
 * 
 * Usage:
 * <ProtectedAction feature="books" action="edit">
 *   <EditButton />
 * </ProtectedAction>
 * 
 * Or with specific roles:
 * <ProtectedAction roles={['owner', 'admin']}>
 *   <AdminOnlyContent />
 * </ProtectedAction>
 */
export function ProtectedAction({
    children,
    feature,
    action,
    fallback = null,
    roles,
}: ProtectedActionProps) {
    const { role, hasPermission, isLoading } = useRole()

    if (isLoading) {
        return null
    }

    // Check by specific roles if provided
    if (roles) {
        if (!roles.includes(role)) {
            return <>{fallback}</>
        }
        return <>{children}</>
    }

    // Check by feature/action permission
    if (!hasPermission(feature, action)) {
        return <>{fallback}</>
    }

    return <>{children}</>
}

interface ProtectedRouteProps {
    children: ReactNode
    roles?: UserRole[]
    feature?: keyof RolePermissions
    redirectTo?: string
}

/**
 * Component to protect entire routes/pages based on role.
 */
export function ProtectedRoute({
    children,
    roles,
    feature,
    redirectTo = '/dashboard',
}: ProtectedRouteProps) {
    const { role, hasPermission, isLoading } = useRole()

    if (isLoading) {
        return (
            <div className="flex items-center justify-center min-h-[400px]">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-600"></div>
            </div>
        )
    }

    // Check by specific roles if provided
    if (roles && !roles.includes(role)) {
        return (
            <div className="flex flex-col items-center justify-center min-h-[400px] text-center">
                <div className="text-6xl mb-4">🔒</div>
                <h2 className="text-2xl font-bold mb-2">Access Denied</h2>
                <p className="text-slate-500 mb-4">
                    Anda tidak memiliki akses ke halaman ini.
                </p>
                <a
                    href={redirectTo}
                    className="px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700"
                >
                    Kembali ke Dashboard
                </a>
            </div>
        )
    }

    // Check by feature permission if provided
    if (feature && !hasPermission(feature, 'view')) {
        return (
            <div className="flex flex-col items-center justify-center min-h-[400px] text-center">
                <div className="text-6xl mb-4">🔒</div>
                <h2 className="text-2xl font-bold mb-2">Access Denied</h2>
                <p className="text-slate-500 mb-4">
                    Anda tidak memiliki akses ke halaman ini.
                </p>
                <a
                    href={redirectTo}
                    className="px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700"
                >
                    Kembali ke Dashboard
                </a>
            </div>
        )
    }

    return <>{children}</>
}
