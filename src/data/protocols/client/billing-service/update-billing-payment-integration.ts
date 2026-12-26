import { Wrapper } from '@/main/protocols/http-wrapper';
import { IntegrationLoadSimpleBillingModel } from '@/data/models/integration-load-simple-billing-model';

export enum BillingPaymentTypeIntegrationModel {
    CASH_ON_DELIVERY = 'CASH_ON_DELIVERY', // Dinheiro á vista
    DEBIT_CARD = 'DEBIT_CARD',
    CREDIT_CARD = 'CREDIT_CARD'
}

export enum BillingPaymentStatusIntegrationModel {
    PENDING = 'PENDING', // Pagamento pendente
    COMPLETED = 'COMPLETED', // Pagamento concluído
    FAILED = 'FAILED', // Pagamento falhou
    LATE = 'LATE', // Pagamento atrasado
    CANCELED = 'CANCELED', // Pagamento cancelado
    REFUND = 'REFUND', // Pagamento estornado
    IN_PROGRESS = 'IN_PROGRESS' // Pagamento em andamento
}

export interface UpdateBillingPaymentIntegrationModel {
    code: string;
    status: BillingPaymentStatusIntegrationModel;
    value: number;
    type: BillingPaymentTypeIntegrationModel;
}

export interface UpdateBillingPaymentIntegration {
    updatePayment: (
        billing: UpdateBillingPaymentIntegrationModel
    ) => Promise<Wrapper<IntegrationLoadSimpleBillingModel>>;
}
