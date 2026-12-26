interface PaymentType {
    name: string;
    id: number;
}

interface PaymentStatus {
    name: string;
    id: number;
    date: Date;
}

export interface Installment {
    code: string;
    installment: number;
    value: number;
    expirationDate: Date;
    status: PaymentStatus;
}

interface Payment {
    value: number;
    installment: number;
    type: PaymentType;
    expirationDate: Date;
    status: PaymentStatus;
    installments?: Installment[];
}

export interface BillingModel {
    id: number;
    name: string;
    description: string;
    amount: number;
    order: string;
    createdAt: Date;
    user?: number;
    payments: Payment[];
    status: string;
    code: string;
}
