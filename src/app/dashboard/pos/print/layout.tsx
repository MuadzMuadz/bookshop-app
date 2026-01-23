import "@/app/globals.css"

export default function PrintLayout({
    children,
}: {
    children: React.ReactNode
}) {
    return (
        <html lang="en">
            <body className="bg-white print:bg-white">
                {children}
            </body>
        </html>
    )
}
