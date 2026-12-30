import { HttpRequest } from '../../protocols';
import { LoadServicosController } from './load-servicos-controller';
import { LoadServicos } from '../../../domain/usecases/servico/load-servicos';
import { PageFilter } from '../../../main/protocols/page-filter';
import { Wrapper } from '../../../main/protocols/http-wrapper';
import { ServicoModel } from '../../../domain/models/servico-model';
import { mockFakeServicoModelList } from '../../../../tests/mock/mock-servico';
import { badRequest, ok } from '../../helpers/http';
import { InvalidParamError } from '../../errors';
import { mockDateAdapter } from '../../../../tests/helper/mock-date-adapter';

describe('LoadServicosController', () => {
    beforeAll(() => {
        mockDateAdapter.set(new Date());
    });

    afterAll(() => {
        mockDateAdapter.reset();
    });

    test('Deve Chamar o LoadServicos com os valores corretos', () => {
        const { sut, loadServicosStub } = makeSut();
        const spy = jest.spyOn(loadServicosStub, 'load');
        const pageFilter: PageFilter = { page: 1, size: 10 };
        sut.handle(makeFakeHttpRequest({ query: pageFilter }));
        expect(spy).toHaveBeenCalledWith(pageFilter);
    });

    test('Deve retornar 400 se startDate nao for YYYY-MM-DD', async () => {
        const { sut, loadServicosStub } = makeSut();
        const spy = jest.spyOn(loadServicosStub, 'load');
        const response = await sut.handle({ query: { startDate: 'Tue Dec 01 2026 00:00:00 GMT-0300' } });
        expect(response).toEqual(badRequest(new InvalidParamError('startDate')));
        expect(spy).not.toBeCalled();
    });

    test('Deve retornar 400 se statusCobranca for diferente de PENDING', async () => {
        const { sut, loadServicosStub } = makeSut();
        const spy = jest.spyOn(loadServicosStub, 'load');
        const response = await sut.handle({ query: { statusCobranca: 'COMPLETED' } });
        expect(response).toEqual(badRequest(new InvalidParamError('statusCobranca')));
        expect(spy).not.toBeCalled();
    });

    test('Deve repassar statusCobranca=PENDING ao LoadServicos', async () => {
        const { sut, loadServicosStub } = makeSut();
        const spy = jest.spyOn(loadServicosStub, 'load');
        await sut.handle({ query: { statusCobranca: 'PENDING' } });
        expect(spy).toHaveBeenCalledWith({ statusCobranca: 'PENDING' });
    });

    test('Deve Retornar 200 com os valores corretos', async () => {
        const { sut } = makeSut();
        const pageFilter: PageFilter = { page: 1, size: 10 };
        const httpResponse = await sut.handle(makeFakeHttpRequest({ query: pageFilter }));
        const payload = {
            content: mockFakeServicoModelList(),
            pagination: makePagination(pageFilter, mockFakeServicoModelList().length)
        };
        expect(httpResponse).toEqual(ok(payload));
    });
});

interface SutTypes {
    sut: LoadServicosController;
    loadServicosStub: LoadServicos;
}

const makeLoadServicos = (): LoadServicos => {
    class LoadServicosStub implements LoadServicos {
        async load(pageFilter?: PageFilter): Promise<Wrapper<ServicoModel[]>> {
            return {
                content: mockFakeServicoModelList(),
                pagination: makePagination(pageFilter, mockFakeServicoModelList().length)
            };
        }
    }
    return new LoadServicosStub();
};

const makeSut = (): SutTypes => {
    const loadServicosStub = makeLoadServicos();
    const sut = new LoadServicosController(loadServicosStub);
    return { sut, loadServicosStub };
};

const makeFakeHttpRequest = (httpRequest?: HttpRequest): HttpRequest => httpRequest;

const makePagination = (pageFilter: PageFilter, total) => ({
    from: 0,
    to: 2,
    lastPage: 1,
    prevPage: null,
    nextPage: null,
    currentPage: pageFilter.page,
    perPage: pageFilter.size,
    total,
    totalItemPage: total.length
});
