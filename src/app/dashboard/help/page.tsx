"use client"

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion"
import { BookOpen, User, ShoppingCart, Truck, Package, Receipt, Info, FileText, Settings } from "lucide-react"

export default function HelpPage() {
    return (
        <div className="space-y-6">
            <div>
                <h1 className="text-2xl font-bold tracking-tight">Help & Documentation</h1>
                <p className="text-slate-500">Guides and tutorials for using the Bookshop Management System.</p>
            </div>

            <Tabs defaultValue="general" className="w-full">
                <TabsList className="grid w-full grid-cols-2 lg:grid-cols-4">
                    <TabsTrigger value="general">General</TabsTrigger>
                    <TabsTrigger value="pos">POS & Retail</TabsTrigger>
                    <TabsTrigger value="inventory">Inventory</TabsTrigger>
                    <TabsTrigger value="wholesale">Wholesale</TabsTrigger>
                </TabsList>

                <TabsContent value="general" className="mt-6 space-y-4">
                    <Card>
                        <CardHeader>
                            <CardTitle className="flex items-center gap-2">
                                <Info className="h-5 w-5 text-indigo-500" />
                                Getting Started
                            </CardTitle>
                            <CardDescription>Basic information about the system.</CardDescription>
                        </CardHeader>
                        <CardContent>
                            <Accordion type="single" collapsible className="w-full">
                                <AccordionItem value="roles">
                                    <AccordionTrigger>User Roles & Permissions</AccordionTrigger>
                                    <AccordionContent>
                                        <ul className="list-disc pl-4 space-y-2">
                                            <li><strong>Owner:</strong> Full access to all features, including financial reports, settings, and user management.</li>
                                            <li><strong>Admin:</strong> Access to inventory, wholesale, resellers, and most operational features. Cannot change system settings.</li>
                                            <li><strong>Staff:</strong> Focused on daily operations like POS (Cashier), managing book stock, and processing transactions.</li>
                                        </ul>
                                    </AccordionContent>
                                </AccordionItem>
                                <AccordionItem value="profile">
                                    <AccordionTrigger>Managing Your Profile</AccordionTrigger>
                                    <AccordionContent>
                                        You can view your profile details by clicking on your avatar in the top-right corner. To change your password or update your information, please contact the Owner.
                                    </AccordionContent>
                                </AccordionItem>
                                <AccordionItem value="theme">
                                    <AccordionTrigger>Dark Mode</AccordionTrigger>
                                    <AccordionContent>
                                        Toggle between Light and Dark mode using the moon/sun icon in the top header bar for better visibility.
                                    </AccordionContent>
                                </AccordionItem>
                            </Accordion>
                        </CardContent>
                    </Card>
                </TabsContent>

                <TabsContent value="pos" className="mt-6 space-y-4">
                    <Card>
                        <CardHeader>
                            <CardTitle className="flex items-center gap-2">
                                <ShoppingCart className="h-5 w-5 text-green-500" />
                                Point of Sale (Retail)
                            </CardTitle>
                            <CardDescription>How to process customer purchases.</CardDescription>
                        </CardHeader>
                        <CardContent>
                            <Accordion type="single" collapsible className="w-full">
                                <AccordionItem value="transaction">
                                    <AccordionTrigger>Creating a New Transaction</AccordionTrigger>
                                    <AccordionContent>
                                        1. Go to <strong>POS Retail</strong> page.<br />
                                        2. Search for books by title or ISBN.<br />
                                        3. Click "Add" to add items to the cart.<br />
                                        4. Adjust quantities if needed.<br />
                                        5. Proceed to payment.
                                    </AccordionContent>
                                </AccordionItem>
                                <AccordionItem value="payment">
                                    <AccordionTrigger>Payment Methods</AccordionTrigger>
                                    <AccordionContent>
                                        The system supports:
                                        <ul className="list-disc pl-4 mt-2">
                                            <li><strong>Cash:</strong> Enter the amount received. The system calculates change.</li>
                                            <li><strong>QRIS:</strong> Generate a QR code for the customer to scan.</li>
                                            <li><strong>Bank Transfer:</strong> Select the bank (BCA, BRI, etc.) to get a Virtual Account number.</li>
                                        </ul>
                                    </AccordionContent>
                                </AccordionItem>
                                <AccordionItem value="receipt">
                                    <AccordionTrigger>Printing Receipts</AccordionTrigger>
                                    <AccordionContent>
                                        After a successful payment, a green "Success" screen will appear. Click the <strong>Print Receipt</strong> button to open the print dialog. Ensure your thermal printer is connected.
                                    </AccordionContent>
                                </AccordionItem>
                            </Accordion>
                        </CardContent>
                    </Card>
                </TabsContent>

                <TabsContent value="inventory" className="mt-6 space-y-4">
                    <Card>
                        <CardHeader>
                            <CardTitle className="flex items-center gap-2">
                                <Package className="h-5 w-5 text-amber-500" />
                                Inventory Management
                            </CardTitle>
                            <CardDescription>Managing books and stock levels.</CardDescription>
                        </CardHeader>
                        <CardContent>
                            <Accordion type="single" collapsible className="w-full">
                                <AccordionItem value="add-book">
                                    <AccordionTrigger>Adding New Books</AccordionTrigger>
                                    <AccordionContent>
                                        Go to the <strong>Books</strong> page and click "Add New Book". Fill in the ISBN, Title, Author, Publisher, and Price details.
                                    </AccordionContent>
                                </AccordionItem>
                                <AccordionItem value="opname">
                                    <AccordionTrigger>Stock Opname</AccordionTrigger>
                                    <AccordionContent>
                                        Use the <strong>Stock Opname</strong> page to reconcile physical stock with the system.<br />
                                        1. Select a book.<br />
                                        2. Enter the actual physical quantity counted.<br />
                                        3. Submit the adjustment. The system will record the difference automatically.
                                    </AccordionContent>
                                </AccordionItem>
                                <AccordionItem value="low-stock">
                                    <AccordionTrigger>Low Stock Alerts</AccordionTrigger>
                                    <AccordionContent>
                                        The dashboard highlights books that are below their minimum stock level. Check the Inventory page regularly for items marked in red/yellow.
                                    </AccordionContent>
                                </AccordionItem>
                            </Accordion>
                        </CardContent>
                    </Card>
                </TabsContent>

                <TabsContent value="wholesale" className="mt-6 space-y-4">
                    <Card>
                        <CardHeader>
                            <CardTitle className="flex items-center gap-2">
                                <Truck className="h-5 w-5 text-blue-500" />
                                Wholesale & Resellers
                            </CardTitle>
                            <CardDescription>Managing bulk orders and partners.</CardDescription>
                        </CardHeader>
                        <CardContent>
                            <Accordion type="single" collapsible className="w-full">
                                <AccordionItem value="resellers">
                                    <AccordionTrigger>Managing Resellers</AccordionTrigger>
                                    <AccordionContent>
                                        Register new resellers in the <strong>Resellers</strong> page. You can set credit limits, terms, and view their purchase history.
                                    </AccordionContent>
                                </AccordionItem>
                                <AccordionItem value="bulk-order">
                                    <AccordionTrigger>Creating Wholesale Orders</AccordionTrigger>
                                    <AccordionContent>
                                        1. Go to <strong>Wholesale</strong> page.<br />
                                        2. Select the Reseller.<br />
                                        3. Add books to the order (wholesale prices apply automatically).<br />
                                        4. Choose shipping and payment options.<br />
                                        5. Generate Invoice and Delivery Order documents.
                                    </AccordionContent>
                                </AccordionItem>
                            </Accordion>
                        </CardContent>
                    </Card>
                </TabsContent>
            </Tabs>

            <Card className="border-indigo-100 bg-indigo-50/50 dark:border-indigo-900 dark:bg-indigo-950/20">
                <CardHeader>
                    <CardTitle className="flex items-center gap-2 text-indigo-700 dark:text-indigo-300">
                        <User className="h-5 w-5" />
                        Need Technical Support?
                    </CardTitle>
                    <CardDescription>
                        If you encounter any issues or need assistance with the system, please contact support.
                    </CardDescription>
                </CardHeader>
                <CardContent>
                    <p className="text-sm font-medium">
                        Email: <a href="mailto:muadz.mail18@gmail.com" className="text-indigo-600 hover:underline dark:text-indigo-400">muadz.mail18@gmail.com</a>
                    </p>
                </CardContent>
            </Card>
        </div>
    )
}
