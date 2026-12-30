import { DbAddServico } from './db-add-servico';
import { SaveServicoModel, SaveServicoRepository } from '../../protocols/db/servico/save-servico-repository';
import { DbServicoModel } from '../../models/db-servico-model';
import {
    mockFakeAddServicoParams,
    mockFakeDbServicoModel,
    mockFakeSaveServicoModel,
    mockFakeServicoModel
} from '../../../../tests/mock/mock-servico';
import { mockDateAdapter } from '../../../../tests/helper/mock-date-adapter';
import { throwError } from '../../../../tests/helper/test-helper';
import {
    SaveIncludedItemModel,
    SaveIncludedItensRepository
} from '../../protocols/db/servico/included-item/save-included-itens-repository';
import { DbIncludedItemModel } from '../../models/db-included-item-model';
import {
    mockFakeDbIncludedItemModelList,
    mockFakeSaveIncludedItemModelList
} from '../../../../tests/mock/mock-included-itens';
import { LoadNotaFiscalByIdServicoRepository } from '@/data/protocols/db/servico/nota-fiscal/load-nota-fiscal-by-id-servico-repository';
import { makeLoadNotaFiscalByIdServicoRepository } from '../../../../tests/mock/mock-load-nota-fiscal-by-id-servico-repository';
import { SaveNotaFiscalRepository } from '@/data/protocols/db/servico/nota-fiscal/save-nota-fiscal-repository';
import { DbMechanicModel } from '@/data/models/db-mechanic-model';
import { mockFakeDbMechanicModelList } from '../../../../tests/mock/mock-mechanic';
import {
    AddMechanicsModel,
    SaveServiceMechanicsRepository
} from '@/data/protocols/db/mechanic/save-service-mechanics-repository';
import { UpdateCarroRepository } from '@/data/protocols/db/carro/update-carro-repository';
import { makeUpdateCarroRepository } from '../../../../tests/mock/mock-update-carro-repository';
import { UniqueIdRepository } from '@/infra/unique-id-repository';
import { mockSpyHttpRequestScopeAuthorization } from '../../../../tests/mock/mock-http-request-scope';
import { SaveServicoBilling } from '@/data/protocols/servico/save-servico-billing';
import { makeSaveServicoBilling } from '../../../../tests/mock/mock-save-servico-billing';
import { TransactionManager } from '@/data/protocols/db/transaction-manager';
import { makeTransactionManager } from '../../../../tests/mock/mock-transaction-manager';
import { RedisCacheRepository } from '@/infra/db/redis/redis-cache-repository';
import { RedisHelper } from '@/infra/db/redis/helpers/redis-helper';
import { makeRedisCacheRepository } from '../../../../tests/mock/mock-redis-cache-repository';

describe('DbAddServico Use Case', () => {
    beforeAll(async () => {
        mockDateAdapter.set(new Date());
        mockOrderCodeStub();
        mockSpyHttpRequestScopeAuthorization();
        await RedisHelper.connect();
    });

    afterAll(async () => {
        mockDateAdapter.reset();
        await RedisHelper.disconnect();
    });

    test('Deve criar um serviço em caso de sucesso, e limpar do cache as orders', async () => {
        const { sut } = makeSut();
        const model = await sut.add(mockFakeAddServicoParams());
        expect(model).toEqual({ content: mockFakeServicoModel() });
        const cached = await (await RedisHelper.getClient()).scan(0, { MATCH: `orders::list*` });
        expect(cached.keys).toHaveLength(0);
    });

    test('Deve criar um serviço em caso de sucesso se "billing" não for enviado', async () => {
        const { sut } = makeSut();
        const { billing, ...orderWithBilling } = mockFakeAddServicoParams();
        const model = await sut.add(orderWithBilling);
        expect(model).toEqual({ content: mockFakeServicoModel() });
    });

    test('Deve lançar uma exceção se SaveServicoRepository lançar uma exceção', async () => {
        const { sut, saveServicoRepositoryStub } = makeSut();
        jest.spyOn(saveServicoRepositoryStub, 'save').mockImplementationOnce(throwError);
        const promise = sut.add(mockFakeAddServicoParams());
        await expect(promise).rejects.toThrow();
    });

    test('Deve chamar SaveServicoRepository com os valores corretos', async () => {
        const { sut, saveServicoRepositoryStub } = makeSut();
        const saveSpy = jest.spyOn(saveServicoRepositoryStub, 'save');
        await sut.add(mockFakeAddServicoParams());
        // itens do mock: 1 x 1 (o valor 100 enviado pelo cliente e ignorado)
        expect(saveSpy).toHaveBeenCalledWith({ ...mockFakeSaveServicoModel(), valor: 1 });
    });

    test('Deve calcular o valor pela soma dos itens arredondada (3 x 0,10 = 0,30), ignorando o valor enviado', async () => {
        const { sut, saveServicoRepositoryStub, saveServicoBillingStub } = makeSut();
        const saveSpy = jest.spyOn(saveServicoRepositoryStub, 'save');
        const billingSpy = jest.spyOn(saveServicoBillingStub, 'save');
        const params = mockFakeAddServicoParams();
        await sut.add({ ...params, valor: 999, itens: [{ ...params.itens[0], quantidade: 3, valor: 0.1 }] });
        expect(saveSpy).toHaveBeenCalledWith(expect.objectContaining({ valor: 0.3 }));
        expect(billingSpy).toHaveBeenCalledWith(expect.objectContaining({ valor: 0.3 }));
    });

    test('Deve chamar SaveIncludedItensRepository com os valores corretos', async () => {
        const { sut, saveIncludedItensRepositoryStub } = makeSut();
        const saveSpy = jest.spyOn(saveIncludedItensRepositoryStub, 'save');
        await sut.add(mockFakeAddServicoParams());
        expect(saveSpy).toHaveBeenCalledWith(mockFakeSaveIncludedItemModelList());
    });

    test('Deve lançar uma exceção se SaveIncludedItensRepository lançar uma exceção', async () => {
        const { sut, saveIncludedItensRepositoryStub } = makeSut();
        jest.spyOn(saveIncludedItensRepositoryStub, 'save').mockImplementationOnce(throwError);
        const promise = sut.add(mockFakeAddServicoParams());
        await expect(promise).rejects.toThrow();
    });

    test('Deve chamar SaveServiceMechanicsRepository com os valores corretos', async () => {
        const { sut, saveServiceMechanicsRepositoryStub } = makeSut();
        const saveSpy = jest.spyOn(saveServiceMechanicsRepositoryStub, 'save');
        await sut.add(mockFakeAddServicoParams());
        expect(saveSpy).toHaveBeenCalledWith(mockFakeServicoModel().id, mockFakeAddServicoParams().mechanics);
    });

    test('Deve chamar SaveServicoBilling com os valores corretos', async () => {
        const { sut, saveServicoBillingStub } = makeSut();
        const spy = jest.spyOn(saveServicoBillingStub, 'save');
        const params = mockFakeAddServicoParams();
        await sut.add(params);
        expect(spy).toHaveBeenCalledWith({
            servicoId: mockFakeDbServicoModel().id_servico,
            clienteId: params.cliente.id,
            carroId: params.carro.id,
            valor: 1,
            description: params.billing.description,
            payments: params.billing.payments
        });
    });

    test('Deve lançar uma exceção se SaveServicoBilling lançar uma exceção', async () => {
        const { sut, saveServicoBillingStub } = makeSut();
        jest.spyOn(saveServicoBillingStub, 'save').mockImplementationOnce(throwError);
        await expect(sut.add(mockFakeAddServicoParams())).rejects.toThrow();
    });

    test('Deve executar todas as escritas dentro de uma única transação', async () => {
        const { sut, transactionManagerStub } = makeSut();
        const spy = jest.spyOn(transactionManagerStub, 'run');
        await sut.add(mockFakeAddServicoParams());
        expect(spy).toHaveBeenCalledTimes(1);
    });

    test('Deve salvar o billing por último, depois de todas as escritas no banco', async () => {
        const {
            sut,
            saveServicoRepositoryStub,
            saveNotaFiscalRepositoryStub,
            saveIncludedItensRepositoryStub,
            updateCarroRepositoryStub,
            saveServiceMechanicsRepositoryStub,
            saveServicoBillingStub
        } = makeSut();
        const dbWrites = [
            jest.spyOn(saveServicoRepositoryStub, 'save'),
            jest.spyOn(saveNotaFiscalRepositoryStub, 'save'),
            jest.spyOn(saveIncludedItensRepositoryStub, 'save'),
            jest.spyOn(updateCarroRepositoryStub, 'update'),
            jest.spyOn(saveServiceMechanicsRepositoryStub, 'save')
        ];
        const billingSpy = jest.spyOn(saveServicoBillingStub, 'save');
        await sut.add(mockFakeAddServicoParams());
        const lastDbWrite = Math.max(...dbWrites.map((spy) => spy.mock.invocationCallOrder[0]));
        expect(billingSpy.mock.invocationCallOrder[0]).toBeGreaterThan(lastDbWrite);
    });

    test('Não deve limpar o cache se a transação falhar', async () => {
        const { sut, saveServicoBillingStub, redisCacheRepositoryStub } = makeSut();
        jest.spyOn(saveServicoBillingStub, 'save').mockImplementationOnce(throwError);
        const spy = jest.spyOn(redisCacheRepositoryStub, 'scanAndDelete');
        await expect(sut.add(mockFakeAddServicoParams())).rejects.toThrow();
        expect(spy).not.toHaveBeenCalled();
    });

    test('Deve limpar o cache somente depois de a transação ser confirmada', async () => {
        const { sut, transactionManagerStub, redisCacheRepositoryStub } = makeSut();
        const events: string[] = [];
        jest.spyOn(transactionManagerStub, 'run').mockImplementationOnce(async (work) => {
            const result = await work();
            events.push('commit');
            return result;
        });
        jest.spyOn(redisCacheRepositoryStub, 'scanAndDelete').mockImplementationOnce(async () => {
            events.push('cache');
        });
        await sut.add(mockFakeAddServicoParams());
        expect(events).toEqual(['commit', 'cache']);
    });

    test('Deve chamar UpdateCarroRepository com os valores corretos', async () => {
        const { sut, updateCarroRepositoryStub } = makeSut();
        const saveSpy = jest.spyOn(updateCarroRepositoryStub, 'update');
        await sut.add(mockFakeAddServicoParams());
        expect(saveSpy).toHaveBeenCalledWith({
            id_carro: mockFakeAddServicoParams().carro.id,
            quilometragem: mockFakeAddServicoParams().quilometragem
        });
    });
});

interface SutTypes {
    sut: DbAddServico;
    saveServicoRepositoryStub: SaveServicoRepository;
    saveIncludedItensRepositoryStub: SaveIncludedItensRepository;
    loadNotaFiscalByIdServicoRepositoryStub: LoadNotaFiscalByIdServicoRepository;
    saveNotaFiscalRepositoryStub: SaveNotaFiscalRepository;
    saveServiceMechanicsRepositoryStub: SaveServiceMechanicsRepository;
    updateCarroRepositoryStub: UpdateCarroRepository;
    saveServicoBillingStub: SaveServicoBilling;
    transactionManagerStub: TransactionManager;
    redisCacheRepositoryStub: RedisCacheRepository;
}

const makeSaveServicoRepository = (): SaveServicoRepository => {
    class AddServicoRepositoryStub implements SaveServicoRepository {
        save(model: SaveServicoModel): Promise<DbServicoModel> {
            return Promise.resolve(mockFakeDbServicoModel());
        }
    }

    return new AddServicoRepositoryStub();
};

const makeSaveIncludedItensRepository = (): SaveIncludedItensRepository => {
    class SaveIncludedItensRepositoryStub implements SaveIncludedItensRepository {
        async save(itens: SaveIncludedItemModel[]): Promise<DbIncludedItemModel[]> {
            return mockFakeDbIncludedItemModelList();
        }
    }

    return new SaveIncludedItensRepositoryStub();
};

const makeSaveNotaFiscalByIdServicoRepository = (): SaveNotaFiscalRepository => {
    class SaveNotaFiscalRepositoryStub implements SaveNotaFiscalRepository {
        save(idServico: number): Promise<void> {
            return;
        }
    }

    return new SaveNotaFiscalRepositoryStub();
};

const makeSaveServiceMechanicsRepository = (): SaveServiceMechanicsRepository => {
    class SaveServiceMechanicsRepositoryStub implements SaveServiceMechanicsRepository {
        save(servico: number, mechanics: AddMechanicsModel): Promise<DbMechanicModel[]> {
            return Promise.resolve(mockFakeDbMechanicModelList());
        }
    }

    return new SaveServiceMechanicsRepositoryStub();
};

const makeSut = (): SutTypes => {
    const saveServicoRepositoryStub = makeSaveServicoRepository();
    const saveIncludedItensRepositoryStub = makeSaveIncludedItensRepository();
    const loadNotaFiscalByIdServicoRepositoryStub = makeLoadNotaFiscalByIdServicoRepository();
    const saveNotaFiscalRepositoryStub = makeSaveNotaFiscalByIdServicoRepository();
    const saveServiceMechanicsRepositoryStub = makeSaveServiceMechanicsRepository();
    const updateCarroRepositoryStub = makeUpdateCarroRepository();
    const saveServicoBillingStub = makeSaveServicoBilling();
    const transactionManagerStub = makeTransactionManager();
    const redisCacheRepositoryStub = makeRedisCacheRepository();

    const sut = new DbAddServico(
        saveServicoRepositoryStub,
        saveIncludedItensRepositoryStub,
        loadNotaFiscalByIdServicoRepositoryStub,
        saveNotaFiscalRepositoryStub,
        saveServiceMechanicsRepositoryStub,
        updateCarroRepositoryStub,
        saveServicoBillingStub,
        redisCacheRepositoryStub,
        transactionManagerStub
    );
    return {
        sut,
        saveServicoRepositoryStub,
        saveIncludedItensRepositoryStub,
        loadNotaFiscalByIdServicoRepositoryStub,
        saveNotaFiscalRepositoryStub,
        saveServiceMechanicsRepositoryStub,
        updateCarroRepositoryStub,
        saveServicoBillingStub,
        redisCacheRepositoryStub,
        transactionManagerStub
    };
};

const mockOrderCodeStub = (): void => {
    jest.spyOn(UniqueIdRepository, 'generate').mockImplementation((size: number, prefix?: string) => {
        return 'OANY_CODE';
    });
};
