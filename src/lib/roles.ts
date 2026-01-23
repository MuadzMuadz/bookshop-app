// Role definitions and permission system for Bookshop Management System

export type UserRole = 'owner' | 'admin' | 'staff'

export interface Permission {
    view: boolean
    create: boolean
    edit: boolean
    delete: boolean
}

export interface RolePermissions {
    dashboard: Permission
    inventory: Permission
    books: Permission
    pos: Permission
    wholesale: Permission
    resellers: Permission
    transactions: Permission
    opname: Permission
    reports: Permission
    ownerView: Permission
    settings: Permission
}

// Define permissions for each role
export const rolePermissions: Record<UserRole, RolePermissions> = {
    owner: {
        dashboard: { view: true, create: true, edit: true, delete: true },
        inventory: { view: true, create: true, edit: true, delete: true },
        books: { view: true, create: true, edit: true, delete: true },
        pos: { view: true, create: true, edit: true, delete: true },
        wholesale: { view: true, create: true, edit: true, delete: true },
        resellers: { view: true, create: true, edit: true, delete: true },
        transactions: { view: true, create: true, edit: true, delete: true },
        opname: { view: true, create: true, edit: true, delete: true },
        reports: { view: true, create: true, edit: true, delete: true },
        ownerView: { view: true, create: true, edit: true, delete: true },
        settings: { view: true, create: true, edit: true, delete: true },
    },
    admin: {
        dashboard: { view: true, create: true, edit: true, delete: false },
        inventory: { view: true, create: true, edit: true, delete: false },
        books: { view: true, create: true, edit: true, delete: false },
        pos: { view: true, create: true, edit: true, delete: false },
        wholesale: { view: true, create: true, edit: true, delete: false },
        resellers: { view: true, create: true, edit: true, delete: false },
        transactions: { view: true, create: false, edit: false, delete: false },
        opname: { view: true, create: true, edit: true, delete: false },
        reports: { view: true, create: false, edit: false, delete: false },
        ownerView: { view: false, create: false, edit: false, delete: false },
        settings: { view: false, create: false, edit: false, delete: false },
    },
    staff: {
        dashboard: { view: true, create: false, edit: false, delete: false },
        inventory: { view: true, create: false, edit: false, delete: false },
        books: { view: true, create: false, edit: false, delete: false },
        pos: { view: true, create: true, edit: false, delete: false },
        wholesale: { view: false, create: false, edit: false, delete: false },
        resellers: { view: false, create: false, edit: false, delete: false },
        transactions: { view: true, create: false, edit: false, delete: false },
        opname: { view: false, create: false, edit: false, delete: false },
        reports: { view: false, create: false, edit: false, delete: false },
        ownerView: { view: false, create: false, edit: false, delete: false },
        settings: { view: false, create: false, edit: false, delete: false },
    },
}

// Navigation items with role access
export interface NavItem {
    name: string
    href: string
    icon: string
    roles: UserRole[]
}

export const navigationConfig: NavItem[] = [
    { name: 'Dashboard', href: '/dashboard', icon: 'LayoutDashboard', roles: ['owner', 'admin', 'staff'] },
    { name: 'Inventory', href: '/dashboard/inventory', icon: 'Package', roles: ['owner', 'admin', 'staff'] },
    { name: 'Books', href: '/dashboard/books', icon: 'BookOpen', roles: ['owner', 'admin', 'staff'] },
    { name: 'POS Retail', href: '/dashboard/pos', icon: 'ShoppingCart', roles: ['owner', 'admin', 'staff'] },
    { name: 'Wholesale', href: '/dashboard/wholesale', icon: 'Truck', roles: ['owner', 'admin'] },
    { name: 'Resellers', href: '/dashboard/resellers', icon: 'Users', roles: ['owner', 'admin'] },
    { name: 'Transactions', href: '/dashboard/transactions', icon: 'Receipt', roles: ['owner', 'admin', 'staff'] },
    { name: 'Stock Opname', href: '/dashboard/opname', icon: 'ClipboardList', roles: ['owner', 'admin'] },
    { name: 'Reports', href: '/dashboard/reports', icon: 'BarChart3', roles: ['owner', 'admin'] },
    { name: 'Owner View', href: '/dashboard/owner', icon: 'TrendingUp', roles: ['owner'] },
]

// Helper functions
export function hasPermission(
    role: UserRole,
    feature: keyof RolePermissions,
    action: keyof Permission
): boolean {
    return rolePermissions[role]?.[feature]?.[action] ?? false
}

export function canAccessRoute(role: UserRole, href: string): boolean {
    const navItem = navigationConfig.find(item =>
        href === item.href || href.startsWith(item.href + '/')
    )
    if (!navItem) return true // Allow access to routes not in config
    return navItem.roles.includes(role)
}

export function getFilteredNavigation(role: UserRole): NavItem[] {
    return navigationConfig.filter(item => item.roles.includes(role))
}

export function getRoleDisplayName(role: UserRole): string {
    const names: Record<UserRole, string> = {
        owner: 'Owner',
        admin: 'Admin',
        staff: 'Staff',
    }
    return names[role] || role
}
