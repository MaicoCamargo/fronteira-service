import { BillingModel } from '@/domain/models/billing-model';
import { SimplePaymentModel } from '@/data/protocols/client/billing-service/save-simple-billing-integration';

export interface SaveServicoBillingParams {
    servicoId: number;
    clienteId: number;
    carroId: number;
    valor: number;
    description?: string;
    payments?: SimplePaymentModel[];
}

export interface SaveServicoBilling {
    save: (params: SaveServicoBillingParams) => Promise<BillingModel>;
}
