import midtransClient from 'midtrans-client'

// Create Snap API instance (for frontend snap integration)
export const snap = new midtransClient.Snap({
    isProduction: false, // sandbox
    serverKey: process.env.MIDTRANS_SERVER_KEY!,
    clientKey: process.env.NEXT_PUBLIC_MIDTRANS_CLIENT_KEY!,
})

// Create Core API instance (for server-side direct API calls)
export const coreApi = new midtransClient.CoreApi({
    isProduction: false,
    serverKey: process.env.MIDTRANS_SERVER_KEY!,
    clientKey: process.env.NEXT_PUBLIC_MIDTRANS_CLIENT_KEY!,
})

export interface MidtransTransactionParams {
    orderId: string
    grossAmount: number
    customerName?: string
    customerEmail?: string
    customerPhone?: string
    items: {
        id: string
        name: string
        price: number
        quantity: number
    }[]
}

// Generate Bank Transfer (VA) transaction
export async function createBankTransferTransaction(
    params: MidtransTransactionParams,
    bank: 'bca' | 'bni' | 'bri' | 'mandiri' | 'permata'
) {
    const transactionDetails = {
        order_id: params.orderId,
        gross_amount: params.grossAmount,
    }

    const itemDetails = params.items.map(item => ({
        id: item.id,
        name: item.name.substring(0, 50), // Midtrans limit
        price: item.price,
        quantity: item.quantity,
    }))

    const customerDetails = {
        first_name: params.customerName || 'Customer',
        email: params.customerEmail || 'customer@bookshop.com',
        phone: params.customerPhone || '08123456789',
    }

    let paymentType: string
    let bankTransfer: Record<string, unknown> = {}

    if (bank === 'mandiri') {
        paymentType = 'echannel'
        bankTransfer = {
            bill_info1: 'Payment:',
            bill_info2: 'Online purchase',
        }
    } else if (bank === 'permata') {
        paymentType = 'permata'
    } else {
        paymentType = 'bank_transfer'
        bankTransfer = {
            bank: bank,
        }
    }

    const parameter: Record<string, unknown> = {
        payment_type: paymentType,
        transaction_details: transactionDetails,
        item_details: itemDetails,
        customer_details: customerDetails,
    }

    if (paymentType === 'bank_transfer') {
        parameter.bank_transfer = bankTransfer
    } else if (paymentType === 'echannel') {
        parameter.echannel = bankTransfer
    }

    const response = await coreApi.charge(parameter as Parameters<typeof coreApi.charge>[0])
    return response
}

// Generate QRIS transaction
export async function createQRISTransaction(params: MidtransTransactionParams) {
    const transactionDetails = {
        order_id: params.orderId,
        gross_amount: params.grossAmount,
    }

    const itemDetails = params.items.map(item => ({
        id: item.id,
        name: item.name.substring(0, 50),
        price: item.price,
        quantity: item.quantity,
    }))

    const customerDetails = {
        first_name: params.customerName || 'Customer',
        email: params.customerEmail || 'customer@bookshop.com',
        phone: params.customerPhone || '08123456789',
    }

    const parameter = {
        payment_type: 'qris',
        transaction_details: transactionDetails,
        item_details: itemDetails,
        customer_details: customerDetails,
        qris: {
            acquirer: 'gopay', // Could be 'gopay' or 'airpay shopee'
        },
    }

    const response = await coreApi.charge(parameter)
    return response
}

// Check transaction status
export async function getTransactionStatus(orderId: string) {
    const response = await coreApi.transaction.status(orderId)
    return response
}

// Cancel transaction
export async function cancelTransaction(orderId: string) {
    const response = await coreApi.transaction.cancel(orderId)
    return response
}
