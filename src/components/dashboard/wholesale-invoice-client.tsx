"use client"

import dynamic from 'next/dynamic'
import { InvoiceDocument } from "@/components/dashboard/wholesale-invoice-view"

// Dynamically import PDFViewer to prevent SSR issues
const PDFViewer = dynamic(
    () => import('@react-pdf/renderer').then(mod => mod.PDFViewer),
    { ssr: false, loading: () => <div className="flex items-center justify-center min-h-screen">Loading PDF viewer...</div> }
)

interface WholesaleInvoiceClientProps {
    order: any
}

export default function WholesaleInvoiceClient({ order }: WholesaleInvoiceClientProps) {
    return (
        <div className="min-h-screen bg-slate-100">
            <PDFViewer style={{ width: '100%', height: '100vh' }}>
                <InvoiceDocument order={order} />
            </PDFViewer>
        </div>
    )
}
