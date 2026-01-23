declare module 'midtrans-client' {
    interface MidtransConfig {
        isProduction: boolean
        serverKey: string
        clientKey: string
    }

    interface TransactionDetails {
        order_id: string
        gross_amount: number
    }

    interface ItemDetails {
        id: string
        name: string
        price: number
        quantity: number
    }

    interface CustomerDetails {
        first_name?: string
        last_name?: string
        email?: string
        phone?: string
    }

    interface ChargeParameter {
        payment_type: string
        transaction_details: TransactionDetails
        item_details?: ItemDetails[]
        customer_details?: CustomerDetails
        bank_transfer?: Record<string, unknown>
        echannel?: Record<string, unknown>
        qris?: Record<string, unknown>
        [key: string]: unknown
    }

    interface TransactionResponse {
        status_code: string
        status_message: string
        transaction_id: string
        order_id: string
        merchant_id: string
        gross_amount: string
        currency: string
        payment_type: string
        transaction_time: string
        transaction_status: string
        fraud_status?: string
        va_numbers?: Array<{ bank: string; va_number: string }>
        permata_va_number?: string
        bill_key?: string
        biller_code?: string
        actions?: Array<{ name: string; method: string; url: string }>
        [key: string]: unknown
    }

    class Snap {
        constructor(config: MidtransConfig)
        createTransaction(parameter: ChargeParameter): Promise<{ token: string; redirect_url: string }>
        createTransactionToken(parameter: ChargeParameter): Promise<string>
        createTransactionRedirectUrl(parameter: ChargeParameter): Promise<string>
    }

    class CoreApi {
        constructor(config: MidtransConfig)
        charge(parameter: ChargeParameter): Promise<TransactionResponse>
        capture(parameter: { transaction_id: string; gross_amount?: number }): Promise<TransactionResponse>
        cardRegister(parameter: Record<string, unknown>): Promise<Record<string, unknown>>
        cardToken(parameter: Record<string, unknown>): Promise<Record<string, unknown>>
        cardPointInquiry(tokenId: string): Promise<Record<string, unknown>>
        transaction: {
            status(orderId: string): Promise<TransactionResponse>
            statusb2b(orderId: string): Promise<TransactionResponse>
            approve(orderId: string): Promise<TransactionResponse>
            deny(orderId: string): Promise<TransactionResponse>
            cancel(orderId: string): Promise<TransactionResponse>
            expire(orderId: string): Promise<TransactionResponse>
            refund(orderId: string, parameter?: Record<string, unknown>): Promise<TransactionResponse>
            refundDirect(orderId: string, parameter?: Record<string, unknown>): Promise<TransactionResponse>
            notification(notificationJson: Record<string, unknown>): Promise<TransactionResponse>
        }
    }

    const midtransClient: {
        Snap: typeof Snap
        CoreApi: typeof CoreApi
    }

    export = midtransClient
}
