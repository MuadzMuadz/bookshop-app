"use client"

import dynamic from 'next/dynamic'
import { formatCurrency, formatDate } from "@/lib/utils"
import { Document, Page, Text, View, StyleSheet, Font } from "@react-pdf/renderer"

// Register font
Font.register({
    family: 'Roboto',
    fonts: [
        { src: 'https://fonts.gstatic.com/s/roboto/v30/KFOmCnqEu92Fr1Me5Q.ttf', fontWeight: 400 },
        { src: 'https://fonts.gstatic.com/s/roboto/v30/KFOlCnqEu92Fr1MmWUlvAw.ttf', fontWeight: 700 },
    ]
})

const styles = StyleSheet.create({
    page: {
        padding: 40,
        fontSize: 10,
        fontFamily: 'Roboto',
    },
    header: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        marginBottom: 30,
    },
    companyName: {
        fontSize: 18,
        fontWeight: 'bold',
        color: '#1e293b',
    },
    companyInfo: {
        fontSize: 9,
        color: '#64748b',
    },
    invoiceTitle: {
        fontSize: 24,
        fontWeight: 'bold',
        color: '#4f46e5',
        textAlign: 'right',
    },
    invoiceNumber: {
        fontSize: 10,
        color: '#64748b',
        textAlign: 'right',
    },
    section: {
        marginBottom: 20,
    },
    sectionTitle: {
        fontSize: 9,
        fontWeight: 'bold',
        color: '#64748b',
        marginBottom: 5,
        textTransform: 'uppercase',
    },
    resellerName: {
        fontSize: 12,
        fontWeight: 'bold',
        marginBottom: 2,
    },
    detailRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        marginBottom: 3,
    },
    detailLabel: {
        fontSize: 9,
        color: '#64748b',
    },
    detailValue: {
        fontSize: 10,
        fontWeight: 'bold',
    },
    table: {
        marginTop: 20,
        marginBottom: 20,
    },
    tableHeader: {
        flexDirection: 'row',
        backgroundColor: '#f1f5f9',
        padding: 8,
        borderBottomWidth: 1,
        borderBottomColor: '#e2e8f0',
    },
    tableRow: {
        flexDirection: 'row',
        padding: 8,
        borderBottomWidth: 1,
        borderBottomColor: '#f1f5f9',
    },
    colItem: { width: '40%' },
    colQty: { width: '15%', textAlign: 'center' },
    colPrice: { width: '22%', textAlign: 'right' },
    colTotal: { width: '23%', textAlign: 'right' },
    tableHeaderText: {
        fontSize: 9,
        fontWeight: 'bold',
        color: '#475569',
    },
    tableText: {
        fontSize: 9,
    },
    tableSubtext: {
        fontSize: 8,
        color: '#94a3b8',
    },
    totalsSection: {
        alignItems: 'flex-end',
        marginTop: 20,
    },
    totalRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        width: 200,
        marginBottom: 5,
    },
    totalLabel: {
        fontSize: 10,
        color: '#64748b',
    },
    totalValue: {
        fontSize: 10,
    },
    grandTotalRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        width: 200,
        paddingTop: 10,
        borderTopWidth: 2,
        borderTopColor: '#1e293b',
    },
    grandTotalLabel: {
        fontSize: 12,
        fontWeight: 'bold',
    },
    grandTotalValue: {
        fontSize: 12,
        fontWeight: 'bold',
    },
    badge: {
        backgroundColor: '#f1f5f9',
        paddingHorizontal: 8,
        paddingVertical: 4,
        borderRadius: 4,
    },
    badgeText: {
        fontSize: 9,
        textTransform: 'uppercase',
    },
    notes: {
        backgroundColor: '#f8fafc',
        padding: 12,
        borderRadius: 4,
        marginTop: 20,
    },
    notesText: {
        fontSize: 9,
        color: '#475569',
    },
    footer: {
        marginTop: 40,
        paddingTop: 20,
        borderTopWidth: 1,
        borderTopColor: '#e2e8f0',
        textAlign: 'center',
    },
    footerText: {
        fontSize: 9,
        color: '#94a3b8',
    },
    // Shipping label styles
    shippingPage: {
        padding: 40,
        fontSize: 10,
        fontFamily: 'Roboto',
    },
    shippingHeader: {
        textAlign: 'center',
        marginBottom: 30,
        paddingBottom: 20,
        borderBottomWidth: 2,
        borderBottomColor: '#1e293b',
        borderStyle: 'dashed',
    },
    shippingTitle: {
        fontSize: 20,
        fontWeight: 'bold',
    },
    addressSection: {
        flexDirection: 'row',
        marginBottom: 30,
    },
    addressBox: {
        width: '50%',
        padding: 10,
    },
    addressLabel: {
        fontSize: 10,
        fontWeight: 'bold',
        color: '#64748b',
        marginBottom: 5,
    },
    addressName: {
        fontSize: 14,
        fontWeight: 'bold',
        marginBottom: 3,
    },
    addressText: {
        fontSize: 10,
        lineHeight: 1.4,
    },
    orderBox: {
        backgroundColor: '#f1f5f9',
        padding: 20,
        textAlign: 'center',
        borderRadius: 4,
    },
    orderBoxLabel: {
        fontSize: 10,
        color: '#64748b',
        marginBottom: 5,
    },
    orderBoxNumber: {
        fontSize: 28,
        fontWeight: 'bold',
        fontFamily: 'Courier',
    },
})

interface InvoiceDocumentProps {
    order: any
}

export function InvoiceDocument({ order }: InvoiceDocumentProps) {
    const isDelivery = order.deliveryType === 'delivery'

    return (
        <Document>
            {/* Invoice Page */}
            <Page size="A4" style={styles.page}>
                {/* Header */}
                <View style={styles.header}>
                    <View>
                        <Text style={styles.companyName}>TOKUKU BAROKAH SUKSES</Text>
                        <Text style={styles.companyInfo}>Jalan Pendidikan No. 123</Text>
                        <Text style={styles.companyInfo}>Telp: 0812-3456-7890</Text>
                    </View>
                    <View>
                        <Text style={styles.invoiceTitle}>INVOICE</Text>
                        <Text style={styles.invoiceNumber}>#{order.orderNumber.slice(-8)}</Text>
                    </View>
                </View>

                {/* Bill To & Details */}
                <View style={{ flexDirection: 'row', marginBottom: 20 }}>
                    <View style={{ width: '50%' }}>
                        <Text style={styles.sectionTitle}>Bill To</Text>
                        <Text style={styles.resellerName}>{order.reseller.name}</Text>
                        {order.reseller.contactPerson && (
                            <Text style={styles.companyInfo}>{order.reseller.contactPerson}</Text>
                        )}
                        {order.reseller.phone && (
                            <Text style={styles.companyInfo}>{order.reseller.phone}</Text>
                        )}
                        {order.reseller.address && (
                            <Text style={styles.companyInfo}>{order.reseller.address}</Text>
                        )}
                    </View>
                    <View style={{ width: '50%', alignItems: 'flex-end' }}>
                        <View style={styles.detailRow}>
                            <Text style={styles.detailLabel}>Order Date: </Text>
                            <Text style={styles.detailValue}>{formatDate(order.orderDate)}</Text>
                        </View>
                        {order.dueDate && (
                            <View style={styles.detailRow}>
                                <Text style={styles.detailLabel}>Due Date: </Text>
                                <Text style={styles.detailValue}>{formatDate(order.dueDate)}</Text>
                            </View>
                        )}
                        <View style={styles.detailRow}>
                            <Text style={styles.detailLabel}>Payment: </Text>
                            <Text style={[styles.detailValue, { textTransform: 'capitalize' }]}>{order.paymentMethod}</Text>
                        </View>
                        <View style={styles.badge}>
                            <Text style={styles.badgeText}>{order.deliveryType}</Text>
                        </View>
                    </View>
                </View>

                {/* Items Table */}
                <View style={styles.table}>
                    <View style={styles.tableHeader}>
                        <Text style={[styles.tableHeaderText, styles.colItem]}>Item</Text>
                        <Text style={[styles.tableHeaderText, styles.colQty]}>Qty</Text>
                        <Text style={[styles.tableHeaderText, styles.colPrice]}>Unit Price</Text>
                        <Text style={[styles.tableHeaderText, styles.colTotal]}>Total</Text>
                    </View>
                    {order.items.map((item: any, i: number) => (
                        <View key={i} style={styles.tableRow}>
                            <View style={styles.colItem}>
                                <Text style={styles.tableText}>{item.book.title}</Text>
                                <Text style={styles.tableSubtext}>ISBN: {item.book.isbn}</Text>
                            </View>
                            <Text style={[styles.tableText, styles.colQty]}>{item.quantityOrdered}</Text>
                            <Text style={[styles.tableText, styles.colPrice]}>{formatCurrency(item.unitPrice)}</Text>
                            <Text style={[styles.tableText, styles.colTotal]}>{formatCurrency(item.totalPrice)}</Text>
                        </View>
                    ))}
                </View>

                {/* Totals */}
                <View style={styles.totalsSection}>
                    <View style={styles.totalRow}>
                        <Text style={styles.totalLabel}>Subtotal</Text>
                        <Text style={styles.totalValue}>{formatCurrency(order.subtotal)}</Text>
                    </View>
                    {order.discountAmount > 0 && (
                        <View style={styles.totalRow}>
                            <Text style={[styles.totalLabel, { color: '#dc2626' }]}>Discount</Text>
                            <Text style={[styles.totalValue, { color: '#dc2626' }]}>-{formatCurrency(order.discountAmount)}</Text>
                        </View>
                    )}
                    {order.tax > 0 && (
                        <View style={styles.totalRow}>
                            <Text style={styles.totalLabel}>Tax</Text>
                            <Text style={styles.totalValue}>{formatCurrency(order.tax)}</Text>
                        </View>
                    )}
                    <View style={styles.grandTotalRow}>
                        <Text style={styles.grandTotalLabel}>TOTAL</Text>
                        <Text style={styles.grandTotalValue}>{formatCurrency(order.total)}</Text>
                    </View>
                </View>

                {/* Notes */}
                {order.notes && (
                    <View style={styles.notes}>
                        <Text style={styles.notesText}>Notes: {order.notes}</Text>
                    </View>
                )}

                {/* Footer */}
                <View style={styles.footer}>
                    <Text style={styles.footerText}>Thank you for your business!</Text>
                    <Text style={styles.footerText}>Powered by BSMS</Text>
                </View>
            </Page>

            {/* Shipping Label Page (only for delivery) */}
            {isDelivery && (
                <Page size="A4" style={styles.shippingPage}>
                    <View style={styles.shippingHeader}>
                        <Text style={styles.shippingTitle}>📦 SHIPPING LABEL</Text>
                    </View>

                    <View style={styles.addressSection}>
                        <View style={styles.addressBox}>
                            <Text style={styles.addressLabel}>FROM:</Text>
                            <Text style={styles.addressName}>TOKUKU BAROKAH SUKSES</Text>
                            <Text style={styles.addressText}>Jalan Pendidikan No. 123</Text>
                            <Text style={styles.addressText}>Telp: 0812-3456-7890</Text>
                        </View>
                        <View style={styles.addressBox}>
                            <Text style={styles.addressLabel}>TO:</Text>
                            <Text style={styles.addressName}>{order.reseller.name}</Text>
                            {order.shippingAddress ? (
                                <Text style={styles.addressText}>{order.shippingAddress}</Text>
                            ) : order.reseller.address ? (
                                <Text style={styles.addressText}>{order.reseller.address}</Text>
                            ) : null}
                            {order.reseller.phone && (
                                <Text style={styles.addressText}>Telp: {order.reseller.phone}</Text>
                            )}
                        </View>
                    </View>

                    <View style={styles.orderBox}>
                        <Text style={styles.orderBoxLabel}>Order Number</Text>
                        <Text style={styles.orderBoxNumber}>#{order.orderNumber.slice(-8)}</Text>
                    </View>

                    {order.trackingNumber && (
                        <View style={{ marginTop: 20, textAlign: 'center' }}>
                            <Text style={styles.companyInfo}>Tracking: {order.trackingNumber}</Text>
                        </View>
                    )}
                </Page>
            )}
        </Document>
    )
}
