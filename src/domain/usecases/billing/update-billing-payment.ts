import { IntegrationLoadSimpleBillingModel } from '@/data/models/integration-load-simple-billing-model';
import { Wrapper } from '@/main/protocols/http-wrapper';

export enum PaymentTypeParams {
    CASH_ON_DELIVERY = 'CASH_ON_DELIVERY', // Dinheiro á vista
    DEBIT_CARD = 'DEBIT_CARD',
    CREDIT_CARD = 'CREDIT_CARD'
}

export enum PaymentStatusParams {
    PENDING = 'PENDING', // Pagamento pendente
    COMPLETED = 'COMPLETED', // Pagamento concluído
    FAILED = 'FAILED', // Pagamento falhou
    LATE = 'LATE', // Pagamento atrasado
    CANCELED = 'CANCELED', // Pagamento cancelado
    REFUND = 'REFUND', // Pagamento estornado
    IN_PROGRESS = 'IN_PROGRESS' // Pagamento em andamento
}

export interface UpdateBillingPaymentParams {
    code: string;
    status: PaymentStatusParams;
    value: number;
    type: PaymentTypeParams;
}

export interface UpdateBillingPayment {
    update: (billing: UpdateBillingPaymentParams) => Promise<Wrapper<IntegrationLoadSimpleBillingModel>>;
}
