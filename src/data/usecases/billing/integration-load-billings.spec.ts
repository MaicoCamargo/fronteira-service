import { IntegrationLoadBillings } from '@/data/usecases/billing/integration-load-billings';
import { LoadBillingsIntegration } from '@/data/protocols/client/billing-service/load-billings-integration';
import { LoadServicosRepository } from '@/data/protocols/db/servico/load-servicos-repository';

const makeSut = () => {
    const loadBillingsIntegration = {
        load: jest.fn().mockResolvedValue({ content: [], pagination: undefined })
    } as unknown as jest.Mocked<LoadBillingsIntegration>;
    const loadServicosRepository = {
        load: jest.fn().mockResolvedValue({ content: [{ id_servico: 42 }] })
    } as unknown as jest.Mocked<LoadServicosRepository>;
    const sut = new IntegrationLoadBillings(loadBillingsIntegration, loadServicosRepository);
    return { sut, loadBillingsIntegration, loadServicosRepository };
};

describe('IntegrationLoadBillings', () => {
    test('filtro order busca o servico pelo codigo informado em order, nao pelo code do billing', async () => {
        const { sut, loadBillingsIntegration, loadServicosRepository } = makeSut();
        await sut.load({ service: 1, page: 1, size: 10, order: 'SERV-1', code: 'BILLING-9' });
        expect(loadServicosRepository.load).toBeCalledWith({ params: { code: 'SERV-1' } });
        expect(loadBillingsIntegration.load).toBeCalledWith(expect.objectContaining({ order: 42, code: 'BILLING-9' }));
    });

    test('sem order nao consulta servicos', async () => {
        const { sut, loadServicosRepository } = makeSut();
        await sut.load({ service: 1, page: 1, size: 10, code: 'BILLING-9' });
        expect(loadServicosRepository.load).not.toBeCalled();
    });
});
