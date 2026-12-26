import { LoadBillingsController } from '@/presentation/controllers/billing/load-billings-controller';
import { LoadBillings } from '@/domain/usecases/billing/load-billings';
import { badRequest, ok } from '@/presentation/helpers/http';
import { InvalidParamError } from '@/presentation/errors';

const makeSut = () => {
    const loadBillings = { load: jest.fn().mockResolvedValue({ content: [] }) } as unknown as jest.Mocked<LoadBillings>;
    return { sut: new LoadBillingsController(loadBillings), loadBillings };
};

describe('LoadBillingsController', () => {
    test('retorna 400 se endDate nao for YYYY-MM-DD, sem chamar o usecase', async () => {
        const { sut, loadBillings } = makeSut();
        const response = await sut.handle({ query: { endDate: 'Tue Dec 01 2026 00:00:00 GMT-0300' } });
        expect(response).toEqual(badRequest(new InvalidParamError('endDate')));
        expect(loadBillings.load).not.toBeCalled();
    });

    test('repassa os filtros validos ao usecase', async () => {
        const { sut, loadBillings } = makeSut();
        const query = { startDate: '2026-12-01', endDate: '2026-12-31' };
        const response = await sut.handle({ query });
        expect(loadBillings.load).toBeCalledWith(query);
        expect(response).toEqual(ok({ content: [] }));
    });
});
