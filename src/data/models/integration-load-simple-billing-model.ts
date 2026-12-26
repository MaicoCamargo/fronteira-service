import { Installment } from '@/domain/models/billing-model';

export interface IntegrationLoadSimpleBillingModel {
    id: number;
    name: string;
    description: string;
    amount: number;
    order: string;
    user: number;
    createdAt: Date;
    payments: Array<{
        value: number;
        installment: number;
        type: {
            name: string;
            id: number;
        };
        expirationDate: Date;
        status: {
            name: string;
            id: number;
            date: Date;
        };
        installments?: Installment[];
    }>;
    status: string;
    code: string;
}
