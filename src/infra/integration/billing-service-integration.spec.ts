import { AxiosHelper } from '@/infra/integration/axios-helper';
import { ENV } from '@/main/config/env';
import { BillingServiceIntegration } from '@/infra/integration/billing-service-integration';
import { makeSaveSimpleBillingIntegrationModel } from '../../../tests/mock/mock-save-simple-billing-model-integration';
import { makeIntegrationLoadSimpleBillingModel } from '../../../tests/mock/mock-integration-load-simple-billing-model';
import { LoadBillingsIntegrationParams } from '@/data/protocols/client/billing-service/load-billings-integration';
import { mockDateAdapter } from '../../../tests/helper/mock-date-adapter';
import { MomentAdapter } from '@/main/adapters/moment-adapter';
import { httpRequestScope } from '@/infra/http/http-request-scope';

const TENANT_CONFIG = { headers: { 'X-Client-ID': undefined } };

describe('Billing Service Integration', () => {
    afterEach(() => {
        jest.restoreAllMocks();
    });

    describe('save()', () => {
        test('Should call AxiosHelper with the correct values', async () => {
            const { sut, axiosHelperStub } = makeSut();
            const spyOn = jest
                .spyOn(axiosHelperStub, 'post')
                .mockResolvedValue(makeIntegrationLoadSimpleBillingModel());
            await sut.save(makeSaveSimpleBillingIntegrationModel());
            expect(spyOn).toBeCalledWith('/billings/simple', makeSaveSimpleBillingIntegrationModel(), TENANT_CONFIG);
        });

        test('Should return a billing in the case of success', async () => {
            const { sut, axiosHelperStub } = makeSut();
            const spyOn = jest
                .spyOn(axiosHelperStub, 'post')
                .mockResolvedValueOnce(makeIntegrationLoadSimpleBillingModel());
            const billingModel = await sut.save(makeSaveSimpleBillingIntegrationModel());
            expect(billingModel).toEqual(makeIntegrationLoadSimpleBillingModel());
            expect(spyOn).toBeCalledWith('/billings/simple', makeSaveSimpleBillingIntegrationModel(), TENANT_CONFIG);
        });
    });

    describe('X-Client-ID por requisicao', () => {
        const model = makeSaveSimpleBillingIntegrationModel();
        const cases: Array<[string, keyof AxiosHelper, (sut: BillingServiceIntegration) => Promise<unknown>]> = [
            ['save', 'post', async (sut) => await sut.save(model)],
            ['load', 'get', async (sut) => await sut.load({})],
            ['updatePayment', 'put', async (sut) => await sut.updatePayment({} as any)],
            ['loadByOrderId', 'get', async (sut) => await sut.loadByOrderId(1)],
            ['update', 'put', async (sut) => await sut.update('code', model)],
            ['cancel', 'patch', async (sut) => await sut.cancel('code')],
            ['delete', 'delete', async (sut) => await sut.delete(1)]
        ];

        test.each(cases)('%s envia o header de tenant na propria chamada', async (_name, method, call) => {
            const { sut, axiosHelperStub } = makeSut();
            const spy = jest.spyOn(axiosHelperStub, method as any).mockResolvedValue({ content: [] });
            await httpRequestScope.run({ clientId: 'tenant-a' } as any, async () => await call(sut));
            const config = spy.mock.calls[0].at(-1);
            expect(config).toEqual({ headers: { 'X-Client-ID': 'tenant-a' } });
        });

        test('Nao altera headers globais do AxiosHelper compartilhado', async () => {
            const { sut, axiosHelperStub } = makeSut();
            const setHeader = jest.spyOn(axiosHelperStub, 'setHeader');
            jest.spyOn(axiosHelperStub, 'patch').mockResolvedValue(undefined);
            await httpRequestScope.run({ clientId: 'tenant-a' } as any, async () => await sut.cancel('code'));
            expect(setHeader).not.toHaveBeenCalled();
        });
    });

    describe('load()', () => {
        beforeAll(() => {
            mockDateAdapter.set(new Date());
        });

        afterAll(() => {
            mockDateAdapter.reset();
        });
        test('Should call AxiosHelper with the correct values', async () => {
            const { sut, axiosHelperStub } = makeSut();
            const spy = jest
                .spyOn(axiosHelperStub, 'get')
                .mockResolvedValue({ content: [makeIntegrationLoadSimpleBillingModel()] });
            const params: LoadBillingsIntegrationParams = {
                startDate: MomentAdapter.format(new Date()),
                endDate: MomentAdapter.format(new Date())
            };
            await sut.load(params);
            expect(spy).toBeCalledWith(
                `/billings/service/${ENV.SERVICE.ID}`,
                {
                    startDate: MomentAdapter.format(),
                    endDate: MomentAdapter.format()
                },
                TENANT_CONFIG
            );
        });

        test('Should return billings filtered by the parameters in case of success', async () => {
            const { sut, axiosHelperStub } = makeSut();
            const spy = jest
                .spyOn(axiosHelperStub, 'get')
                .mockResolvedValueOnce({ content: [makeIntegrationLoadSimpleBillingModel()] });
            const params: LoadBillingsIntegrationParams = {
                startDate: MomentAdapter.format(new Date()),
                endDate: MomentAdapter.format(new Date())
            };
            const billingModel = await sut.load(params);
            expect(spy).toBeCalledWith(
                `/billings/service/${ENV.SERVICE.ID}`,
                {
                    startDate: MomentAdapter.format(),
                    endDate: MomentAdapter.format()
                },
                TENANT_CONFIG
            );

            expect(billingModel.content).toEqual([makeIntegrationLoadSimpleBillingModel()]);
        });
    });
});

interface SutTypes {
    axiosHelperStub: AxiosHelper;
    sut: BillingServiceIntegration;
}

const makeAxiosHelperStub = (): AxiosHelper => {
    return AxiosHelper.getInstance(ENV.BILLING_SERVICE_HOST);
};

const makeSut = (): SutTypes => {
    const axiosHelperStub = makeAxiosHelperStub();
    const sut = new BillingServiceIntegration(axiosHelperStub);
    return { axiosHelperStub, sut };
};
