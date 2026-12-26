import { IntegrationUpdateBillingPayment } from '@/data/usecases/billing/integration-update-billing-payment';
import { UpdateBillingPaymentIntegration } from '@/data/protocols/client/billing-service/update-billing-payment-integration';
import { PaymentStatusParams, PaymentTypeParams } from '@/domain/usecases/billing/update-billing-payment';

describe('IntegrationUpdateBillingPayment', () => {
    test('envia o code da parcela, e o nome de status e tipo, ao billing-service', async () => {
        const updatePayment = jest.fn().mockResolvedValue({ content: null });
        const sut = new IntegrationUpdateBillingPayment({ updatePayment } as UpdateBillingPaymentIntegration);
        await sut.update({
            code: 'PK3M7Q2X',
            value: 100,
            type: PaymentTypeParams.CREDIT_CARD,
            status: PaymentStatusParams.COMPLETED
        });
        expect(updatePayment).toBeCalledWith({
            code: 'PK3M7Q2X',
            value: 100,
            type: 'CREDIT_CARD',
            status: 'COMPLETED'
        });
    });
});
