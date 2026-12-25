import { IncludedItemModel, ServicoModel } from '../../models/servico-model';
import { Wrapper } from '@/main/protocols/http-wrapper';

export type AddItemParams = Required<IncludedItemModel>;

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

export interface AddPaymentParams {
    installments: number;
    value: number;
    status: PaymentStatus;
    type: PaymentType;
}

export interface AddBillingParams {
    description: string;
    amount: number;
    payments: AddPaymentParams[];
}

export type AddServicoParams = Omit<ServicoModel, 'id' | 'data' | 'lastUpdate' | 'mecanicos' | 'billing' | 'code'> & {
    mechanics?: number[];
    billing?: AddBillingParams;
};

export interface AddServico {
    add: (params: AddServicoParams) => Promise<Wrapper<ServicoModel>>;
}
