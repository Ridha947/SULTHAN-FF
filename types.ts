export enum PackType {
    DIAMOND = 'DIAMOND',
    MEMBERSHIP = 'MEMBERSHIP'
}

export interface Pack {
    id: string;
    name: string;
    type: PackType;
    price: number;
    amount?: number; // Only for diamonds
    imageUrl: string;
    description?: string;
}

export enum OrderStatus {
    PENDING = 'PENDING',
    COMPLETED = 'COMPLETED',
    CANCELLED = 'CANCELLED'
}

export enum PaymentMethod {
    EZ_CASH = 'EZ_CASH',
    BANK_TRANSFER = 'BANK_TRANSFER'
}

export interface Order {
    id: string;
    uid: string; // Free Fire UID
    packId: string;
    packName: string;
    price: number;
    paymentMethod: PaymentMethod;
    receiptFileName?: string; // Simulated file upload
    status: OrderStatus;
    timestamp: number;
    customerNote?: string;
}

export interface BankDetails {
    bankName: string;
    accountNumber: string;
    accountName: string;
    branch: string;
}