import { IntegrationLoadSimpleBillingModel } from '@/data/models/integration-load-simple-billing-model';
import { Wrapper } from '@/main/protocols/http-wrapper';

export enum PaymentStatus {
    PENDING = 'PENDING', // Pagamento pendente
    COMPLETED = 'COMPLETED', // Pagamento concluído
    FAILED = 'FAILED', // Pagamento falhou
    LATE = 'LATE', // Pagamento atrasado
    CANCELED = 'CANCELED', // Pagamento cancelado
    REFUND = 'REFUND', // Pagamento estornado
    IN_PROGRESS = 'IN_PROGRESS' // Pagamento em andamento
}

export enum PaymentType {
    CASH_ON_DELIVERY = 'CASH_ON_DELIVERY', // Dinheiro á vista
    DEBIT_CARD = 'DEBIT_CARD',
    CREDIT_CARD = 'CREDIT_CARD',
    BANK_SLIP = 'BANK_SLIP', // boleto
    INSTALLMENT_CASH = 'INSTALLMENT_CASH'
}

export interface SimplePaymentModel {
    installments: number;
    value: number;
    status: PaymentStatus;
    type: PaymentType;
}

export interface SaveSimpleBillingIntegrationModel {
    name: string;
    description?: string;
    amount: number;
    order: string;
    user: number;
    service: number;
    payments: SimplePaymentModel[];
}

export interface SaveSimpleBillingIntegration {
    save: (billing: SaveSimpleBillingIntegrationModel) => Promise<Wrapper<IntegrationLoadSimpleBillingModel>>;
}
