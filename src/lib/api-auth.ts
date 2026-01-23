import { createServerClient } from '@supabase/ssr'
import { cookies } from 'next/headers'
import { UserRole } from './roles'
import { NextResponse } from 'next/server'

export async function getSession() {
    const cookieStore = await cookies()
    const supabase = createServerClient(
        process.env.NEXT_PUBLIC_SUPABASE_URL!,
        process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
        {
            cookies: {
                getAll() {
                    return cookieStore.getAll()
                },
                setAll(cookiesToSet) {
                    try {
                        cookiesToSet.forEach(({ name, value, options }) =>
                            cookieStore.set(name, value, options)
                        )
                    } catch {
                        // The `setAll` method was called from a Server Component.
                        // This can be ignored if you have middleware refreshing
                        // user sessions.
                    }
                },
            },
        }
    )

    const { data: { session } } = await supabase.auth.getSession()
    return session
}

export async function getUserRole(): Promise<UserRole> {
    const session = await getSession()
    if (!session?.user) return 'staff' // Default fallback, though middleware usually protects auth

    const userRole = session.user.user_metadata?.role as UserRole
    if (userRole && ['owner', 'admin', 'staff'].includes(userRole)) {
        return userRole
    }

    return 'staff' // Default role
}

export async function authorizeApi(allowedRoles: UserRole[]) {
    try {
        const role = await getUserRole()

        if (!allowedRoles.includes(role)) {
            return false
        }

        return true
    } catch (error) {
        console.error('API Authorization error:', error)
        return false
    }
}

export async function requireRole(allowedRoles: UserRole[]) {
    const isAllowed = await authorizeApi(allowedRoles)

    if (!isAllowed) {
        return NextResponse.json(
            { error: 'Forbidden: Insufficient permissions' },
            { status: 403 }
        )
    }

    return null // Return null if authorized
}
