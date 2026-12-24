import { SaveServicoBilling } from '@/data/protocols/servico/save-servico-billing';
import { BillingModel } from '@/domain/models/billing-model';
import { mockFakeServicoModel } from './mock-servico';

export const makeSaveServicoBilling = (): SaveServicoBilling => {
    class SaveServicoBillingStub implements SaveServicoBilling {
        async save(): Promise<BillingModel> {
            return mockFakeServicoModel().billing;
        }
    }
    return new SaveServicoBillingStub();
};
