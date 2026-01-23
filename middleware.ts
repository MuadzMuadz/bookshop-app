import { createServerClient } from '@supabase/ssr'
import { NextResponse, type NextRequest } from 'next/server'

export async function middleware(request: NextRequest) {
    let response = NextResponse.next({
        request: {
            headers: request.headers,
        },
    })

    const supabase = createServerClient(
        process.env.NEXT_PUBLIC_SUPABASE_URL!,
        process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
        {
            cookies: {
                getAll() {
                    return request.cookies.getAll()
                },
                setAll(cookiesToSet) {
                    cookiesToSet.forEach(({ name, value, options }) => request.cookies.set(name, value))
                    response = NextResponse.next({
                        request: {
                            headers: request.headers,
                        },
                    })
                    cookiesToSet.forEach(({ name, value, options }) =>
                        response.cookies.set(name, value, options)
                    )
                },
            },
        }
    )

    const {
        data: { user },
    } = await supabase.auth.getUser()

    // 1. Protected Routes: /dashboard
    if (request.nextUrl.pathname.startsWith('/dashboard')) {
        if (!user) {
            const redirectUrl = request.nextUrl.clone()
            redirectUrl.pathname = '/login'
            return NextResponse.redirect(redirectUrl)
        }

        // Role-based redirect for Staff
        const role = user.user_metadata?.role
        if (role === 'staff' && request.nextUrl.pathname === '/dashboard') {
            const redirectUrl = request.nextUrl.clone()
            redirectUrl.pathname = '/dashboard/pos'
            return NextResponse.redirect(redirectUrl)
        }
    }

    // 2. Auth Routes: /login (Redirect to dashboard if already logged in)
    if (request.nextUrl.pathname.startsWith('/login')) {
        if (user) {
            const redirectUrl = request.nextUrl.clone()

            // Redirect staff directly to POS
            const role = user.user_metadata?.role
            if (role === 'staff') {
                redirectUrl.pathname = '/dashboard/pos'
            } else {
                redirectUrl.pathname = '/dashboard'
            }

            return NextResponse.redirect(redirectUrl)
        }
    }

    // 3. Root: Redirect to dashboard (will trigger login redirect if not auth) or login
    if (request.nextUrl.pathname === '/') {
        const redirectUrl = request.nextUrl.clone()
        // We can just redirect to /dashboard and let the logic above handle the staff redirect
        // But doing it here saves a redirect hop if we have the user
        if (user && user.user_metadata?.role === 'staff') {
            redirectUrl.pathname = '/dashboard/pos'
        } else {
            redirectUrl.pathname = '/dashboard'
        }
        return NextResponse.redirect(redirectUrl)
    }

    return response
}

export const config = {
    matcher: ['/dashboard/:path*', '/login', '/'],
}
