import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Badge } from "@/components/ui/badge"
import { Settings, User, Bell, Shield, Palette, Database } from "lucide-react"
import { getUserRole } from "@/lib/api-auth"
import { redirect } from "next/navigation"

export default async function SettingsPage() {
    // Strict protection: Owner ONLY
    const role = await getUserRole()
    if (role !== 'owner') {
        redirect('/dashboard')
    }

    return (
        <div className="space-y-6">
            {/* Page Header */}
            <div>
                <h1 className="text-3xl font-bold bg-gradient-to-r from-slate-900 to-slate-700 bg-clip-text text-transparent dark:from-white dark:to-slate-300">
                    Settings
                </h1>
                <p className="text-slate-500 mt-1">
                    Manage your application settings.
                </p>
            </div>

            <div className="grid gap-6 lg:grid-cols-2">
                {/* Profile Settings */}
                <Card>
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2">
                            <User className="h-5 w-5" />
                            Profile
                        </CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        <div className="space-y-2">
                            <Label>Display Name</Label>
                            <Input defaultValue="Admin" />
                        </div>
                        <div className="space-y-2">
                            <Label>Email</Label>
                            <Input defaultValue="admin@barokahsukses.com" />
                        </div>
                        <div className="space-y-2">
                            <Label>Role</Label>
                            <div className="flex items-center gap-2">
                                <Badge>Warehouse Manager</Badge>
                            </div>
                        </div>
                        <Button>Save Changes</Button>
                    </CardContent>
                </Card>

                {/* Notification Settings */}
                <Card>
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2">
                            <Bell className="h-5 w-5" />
                            Notifications
                        </CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        <div className="flex items-center justify-between py-2">
                            <div>
                                <p className="font-medium">Low Stock Alerts</p>
                                <p className="text-sm text-slate-500">Get notified when stock is low</p>
                            </div>
                            <input type="checkbox" defaultChecked className="h-5 w-5" />
                        </div>
                        <div className="flex items-center justify-between py-2">
                            <div>
                                <p className="font-medium">New Orders</p>
                                <p className="text-sm text-slate-500">Notify on new wholesale orders</p>
                            </div>
                            <input type="checkbox" defaultChecked className="h-5 w-5" />
                        </div>
                        <div className="flex items-center justify-between py-2">
                            <div>
                                <p className="font-medium">Payment Due</p>
                                <p className="text-sm text-slate-500">Remind about pending payments</p>
                            </div>
                            <input type="checkbox" defaultChecked className="h-5 w-5" />
                        </div>
                    </CardContent>
                </Card>

                {/* Security */}
                <Card>
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2">
                            <Shield className="h-5 w-5" />
                            Security
                        </CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        <div className="space-y-2">
                            <Label>Current Password</Label>
                            <Input type="password" />
                        </div>
                        <div className="space-y-2">
                            <Label>New Password</Label>
                            <Input type="password" />
                        </div>
                        <div className="space-y-2">
                            <Label>Confirm Password</Label>
                            <Input type="password" />
                        </div>
                        <Button>Update Password</Button>
                    </CardContent>
                </Card>

                {/* Appearance */}
                <Card>
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2">
                            <Palette className="h-5 w-5" />
                            Appearance
                        </CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        <div className="flex items-center justify-between py-2">
                            <div>
                                <p className="font-medium">Dark Mode</p>
                                <p className="text-sm text-slate-500">Use dark theme</p>
                            </div>
                            <input type="checkbox" className="h-5 w-5" />
                        </div>
                        <div className="flex items-center justify-between py-2">
                            <div>
                                <p className="font-medium">Compact View</p>
                                <p className="text-sm text-slate-500">Reduce spacing in tables</p>
                            </div>
                            <input type="checkbox" className="h-5 w-5" />
                        </div>
                    </CardContent>
                </Card>

                {/* Database */}
                <Card className="lg:col-span-2">
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2">
                            <Database className="h-5 w-5" />
                            Database & Backup
                        </CardTitle>
                    </CardHeader>
                    <CardContent>
                        <div className="grid gap-4 md:grid-cols-3">
                            <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-900">
                                <p className="font-medium">Database Status</p>
                                <p className="text-sm text-slate-500">PostgreSQL (Supabase)</p>
                                <Badge variant="success" className="mt-2">Connected</Badge>
                            </div>
                            <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-900">
                                <p className="font-medium">Last Backup</p>
                                <p className="text-sm text-slate-500">Automatic daily</p>
                                <Badge variant="secondary" className="mt-2">Supabase Managed</Badge>
                            </div>
                            <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-900">
                                <p className="font-medium">Export Data</p>
                                <p className="text-sm text-slate-500">Download all data</p>
                                <Button variant="outline" size="sm" className="mt-2">Export CSV</Button>
                            </div>
                        </div>
                    </CardContent>
                </Card>
            </div>
        </div>
    )
}
