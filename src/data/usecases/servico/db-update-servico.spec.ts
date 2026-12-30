import { valorServico } from './servico-total';
import { UpdateServicoModel, UpdateServicoRepository } from '../../protocols/db/servico/update-servico-repository';
import { DbUpdateServico } from './db-update-servico';
import { DbServicoModel } from '../../models/db-servico-model';
import { ServicoModel } from '@/domain/models/servico-model';
import { mockFakeDbServicoModel, mockFakeServicoModel } from '../../../../tests/mock/mock-servico';
import { LoadCarroByIdRepository } from '../../protocols/db/carro/load-carro-by-id-repository';
import { DbCarroModel } from '../../models/db-carro-model';
import { mockFakeDbCarroModel } from '../../../../tests/mock/mock-carro';
import { mockDateAdapter } from '../../../../tests/helper/mock-date-adapter';
import { DbIncludedItemModel } from '../../models/db-included-item-model';
import {
    mockFakeDbIncludedItemModel,
    mockFakeDbIncludedItemModelList
} from '../../../../tests/mock/mock-included-itens';
import { LoadClienteByIdServicoRepository } from '../../protocols/db/cliente/load-cliente-by-id-servico-repository';
import { DbClienteModel } from '../../models/db-cliente-model';
import { mockFakeDbClienteModel } from '../../../../tests/mock/mock-cliente';
import {
    UpdateIncludedItemModel,
    UpdateIncludedItemRepository
} from '../../protocols/db/servico/included-item/update-included-item-repository';
import { LoadIncludedItensRepository } from '../../protocols/db/servico/included-item/load-included-itens-repository';
import {
    SaveIncludedItemModel,
    SaveIncludedItensRepository
} from '../../protocols/db/servico/included-item/save-included-itens-repository';
import { DeleteIncludedItemRepository } from '../../protocols/db/servico/included-item/delete-included-item-repository';
import { LoadNotaFiscalByIdServicoRepository } from '@/data/protocols/db/servico/nota-fiscal/load-nota-fiscal-by-id-servico-repository';
import { makeLoadNotaFiscalByIdServicoRepository } from '../../../../tests/mock/mock-load-nota-fiscal-by-id-servico-repository';
import { makeUpdateCarroRepository } from '../../../../tests/mock/mock-update-carro-repository';
import { UpdateNotaFiscalRepository } from '@/data/protocols/db/servico/nota-fiscal/update-nota-fiscal-repository';
import { DbMechanicModel } from '@/data/models/db-mechanic-model';
import { mockFakeDbMechanicModelList, mockFakeMechanicModelList } from '../../../../tests/mock/mock-mechanic';
import { UpdateServiceMechanicsRepository } from '@/data/protocols/db/mechanic/update-service-mechanics-repository';
import { AddMechanicsModel } from '@/data/protocols/db/mechanic/save-service-mechanics-repository';
import { UpdateCarroRepository } from '@/data/protocols/db/carro/update-carro-repository';
import { CancelBillingIntegration } from '@/data/protocols/client/billing-service/cancel-billing-integration';
import { mockSpyHttpRequestScopeAuthorization } from '../../../../tests/mock/mock-http-request-scope';
import { SaveServicoBilling } from '@/data/protocols/servico/save-servico-billing';
import { makeSaveServicoBilling } from '../../../../tests/mock/mock-save-servico-billing';
import { RedisCacheRepository } from '@/infra/db/redis/redis-cache-repository';
import { makeRedisCacheRepository } from '../../../../tests/mock/mock-redis-cache-repository';
import { throwError } from '../../../../tests/helper/test-helper';
import { TransactionManager } from '@/data/protocols/db/transaction-manager';
import { makeTransactionManager } from '../../../../tests/mock/mock-transaction-manager';
import { RedisHelper } from '@/infra/db/redis/helpers/redis-helper';

describe('DbUpdateServico Use Case', () => {
    beforeAll(async () => {
        mockDateAdapter.set(new Date());
        mockSpyHttpRequestScopeAuthorization();
        await RedisHelper.connect();
    });

    afterAll(async () => {
        mockDateAdapter.reset();
        await RedisHelper.disconnect();
    });

    test('Deve editar um servico em caso de sucesso', async () => {
        const { sut } = makeSut();
        const servico = await sut.update(makeFakeUpdatedServicoModel());
        const servicoQuilometragemCarroUpdated = {
            ...servico,
            carro: { ...servico.carro, quilometragem: servico.quilometragem }
        };
        const cached = await (await RedisHelper.getClient()).scan(0, { MATCH: `orders::list*` });
        expect(servico).toEqual(servicoQuilometragemCarroUpdated);
        expect(cached.keys).toHaveLength(0);
    });

    test('Deve chamar UpdateNotaFiscalRepository com valores corretos', async () => {
        const { sut, updateNotaFiscalRepositoryStub } = makeSut();
        const spy = jest.spyOn(updateNotaFiscalRepositoryStub, 'update');
        await sut.update(makeFakeUpdatedServicoModel());
        expect(spy).toHaveBeenCalledWith(makeFakeUpdatedServicoModel().id, makeFakeUpdatedServicoModel().nota);
    });

    test('Deve chamar UpdateCarroRepository com valores corretos', async () => {
        const { sut, updateCarroRepositoryStub } = makeSut();
        const spy = jest.spyOn(updateCarroRepositoryStub, 'update');
        await sut.update(makeFakeUpdatedServicoModel());
        expect(spy).toHaveBeenCalledWith({
            id_carro: makeFakeUpdatedServicoModel().carro.id,
            quilometragem: makeFakeUpdatedServicoModel().quilometragem
        });
    });

    test('Deve chamar SaveServicoBilling com os valores corretos', async () => {
        const { sut, saveServicoBillingStub } = makeSut();
        const spy = jest.spyOn(saveServicoBillingStub, 'save');
        const params = makeFakeUpdatedServicoModel();
        await sut.update(params);
        expect(spy).toHaveBeenCalledWith({
            servicoId: params.id,
            clienteId: params.cliente.id,
            carroId: params.carro.id,
            valor: valorServico(params.itens)
        });
    });

    test('Deve calcular o valor pela soma dos itens arredondada (3 x 0,10 = 0,30), ignorando o valor enviado', async () => {
        const { sut, saveServicoBillingStub, updateServicoRepositoryStub } = makeSut();
        const billingSpy = jest.spyOn(saveServicoBillingStub, 'save');
        const updateSpy = jest.spyOn(updateServicoRepositoryStub, 'update');
        const params = makeFakeUpdatedServicoModel();
        await sut.update({ ...params, valor: 999, itens: [{ ...params.itens[0], quantidade: 3, valor: 0.1 }] });
        expect(updateSpy).toHaveBeenCalledWith(expect.objectContaining({ valor: 0.3 }));
        expect(billingSpy).toHaveBeenCalledWith(expect.objectContaining({ valor: 0.3 }));
    });

    test('Deve lançar uma exceção se SaveServicoBilling lançar uma exceção', async () => {
        const { sut, saveServicoBillingStub } = makeSut();
        jest.spyOn(saveServicoBillingStub, 'save').mockImplementationOnce(throwError);
        await expect(sut.update(makeFakeUpdatedServicoModel())).rejects.toThrow();
    });

    test('Deve executar todas as escritas dentro de uma única transação', async () => {
        const { sut, transactionManagerStub } = makeSut();
        const spy = jest.spyOn(transactionManagerStub, 'run');
        await sut.update(makeFakeUpdatedServicoModel());
        expect(spy).toHaveBeenCalledTimes(1);
    });

    test('Deve criar o novo billing antes de cancelar o anterior', async () => {
        const { sut, saveServicoBillingStub, cancelBillingIntegrationStub } = makeSut();
        const saveSpy = jest.spyOn(saveServicoBillingStub, 'save');
        const cancelSpy = jest.spyOn(cancelBillingIntegrationStub, 'cancel');
        const params = makeFakeUpdatedServicoModel();
        await sut.update(params);
        expect(cancelSpy).toHaveBeenCalledWith(params.billing.code);
        expect(cancelSpy.mock.invocationCallOrder[0]).toBeGreaterThan(saveSpy.mock.invocationCallOrder[0]);
    });

    test('Não deve cancelar billing quando o serviço não tinha um', async () => {
        const { sut, cancelBillingIntegrationStub } = makeSut();
        const spy = jest.spyOn(cancelBillingIntegrationStub, 'cancel');
        const { billing, ...params } = makeFakeUpdatedServicoModel();
        await sut.update(params);
        expect(spy).not.toHaveBeenCalled();
    });

    test('Não deve cancelar o billing anterior se criar o novo falhar', async () => {
        const { sut, saveServicoBillingStub, cancelBillingIntegrationStub } = makeSut();
        jest.spyOn(saveServicoBillingStub, 'save').mockImplementationOnce(throwError);
        const spy = jest.spyOn(cancelBillingIntegrationStub, 'cancel');
        await expect(sut.update(makeFakeUpdatedServicoModel())).rejects.toThrow();
        expect(spy).not.toHaveBeenCalled();
    });

    test('Deve cancelar o billing novo e relançar o erro se cancelar o anterior falhar', async () => {
        const { sut, saveServicoBillingStub, cancelBillingIntegrationStub } = makeSut();
        const created = { ...mockFakeServicoModel().billing, code: 'NEW_CODE' };
        jest.spyOn(saveServicoBillingStub, 'save').mockResolvedValueOnce(created);
        const params = makeFakeUpdatedServicoModel();
        const spy = jest
            .spyOn(cancelBillingIntegrationStub, 'cancel')
            .mockImplementationOnce(throwError)
            .mockResolvedValueOnce(undefined);
        await expect(sut.update(params)).rejects.toThrow();
        expect(spy).toHaveBeenNthCalledWith(1, params.billing.code);
        expect(spy).toHaveBeenNthCalledWith(2, 'NEW_CODE');
    });

    test('Deve salvar o billing depois de todas as escritas no banco', async () => {
        const {
            sut,
            updateServicoRepositoryStub,
            updateNotaFiscalRepositoryStub,
            updateCarroRepositoryStub,
            updateServiceMechanicsRepositoryStub,
            saveServicoBillingStub
        } = makeSut();
        const dbWrites = [
            jest.spyOn(updateServicoRepositoryStub, 'update'),
            jest.spyOn(updateNotaFiscalRepositoryStub, 'update'),
            jest.spyOn(updateCarroRepositoryStub, 'update'),
            jest.spyOn(updateServiceMechanicsRepositoryStub, 'update')
        ];
        const billingSpy = jest.spyOn(saveServicoBillingStub, 'save');
        await sut.update(makeFakeUpdatedServicoModel());
        const lastDbWrite = Math.max(...dbWrites.map((spy) => spy.mock.invocationCallOrder[0]));
        expect(billingSpy.mock.invocationCallOrder[0]).toBeGreaterThan(lastDbWrite);
    });

    test('Não deve limpar o cache se a transação falhar', async () => {
        const { sut, saveServicoBillingStub, redisCacheRepositoryStub } = makeSut();
        jest.spyOn(saveServicoBillingStub, 'save').mockImplementationOnce(throwError);
        const spy = jest.spyOn(redisCacheRepositoryStub, 'scanAndDelete');
        await expect(sut.update(makeFakeUpdatedServicoModel())).rejects.toThrow();
        expect(spy).not.toHaveBeenCalled();
    });

    // @TODO criar teste para validar se ocorreu update da nota fiscal
});

interface SutTypes {
    updateServicoRepositoryStub: UpdateServicoRepository;
    loadClienteByIdServicoRepositoryStub: LoadClienteByIdServicoRepository;
    updateIncludedItemRepositoryStub: UpdateIncludedItemRepository;
    loadIncludedItensRepositoryStub: LoadIncludedItensRepository;
    deleteIncludedItemRepositoryStub: DeleteIncludedItemRepository;
    loadNotaFiscalByIdServicoRepositoryStub: LoadNotaFiscalByIdServicoRepository;
    updateNotaFiscalRepositoryStub: UpdateNotaFiscalRepository;
    updateServiceMechanicsRepositoryStub: UpdateServiceMechanicsRepository;
    updateCarroRepositoryStub: UpdateCarroRepository;
    cancelBillingIntegrationStub: CancelBillingIntegration;
    saveServicoBillingStub: SaveServicoBilling;
    transactionManagerStub: TransactionManager;
    redisCacheRepositoryStub: RedisCacheRepository;
    sut: DbUpdateServico;
}

const makeUpdateServicoRepository = (): UpdateServicoRepository => {
    class UpdateServicoRepositoryStub implements UpdateServicoRepository {
        async update(model: UpdateServicoModel): Promise<DbServicoModel> {
            return Promise.resolve(makeFakeUpdatedDbServicoModel());
        }
    }
    return new UpdateServicoRepositoryStub();
};

const makeLoadCarroByIdRepository = (): LoadCarroByIdRepository => {
    class LoadCarroByIdRepositoryStub implements LoadCarroByIdRepository {
        async loadById({ id_carro: number }): Promise<DbCarroModel> {
            return Promise.resolve(mockFakeDbCarroModel());
        }
    }
    return new LoadCarroByIdRepositoryStub();
};

const makeLoadClienteByIdServicoRepository = (): LoadClienteByIdServicoRepository => {
    class LoadClienteByIdServicoRepositoryStub implements LoadClienteByIdServicoRepository {
        loadByIdServico(servicoId: number): Promise<DbClienteModel> {
            return Promise.resolve(mockFakeDbClienteModel());
        }
    }
    return new LoadClienteByIdServicoRepositoryStub();
};

const makeUpdateIncludedItemRepository = (): UpdateIncludedItemRepository => {
    class UpdateIncludedItemRepositoryStub implements UpdateIncludedItemRepository {
        async update(model: UpdateIncludedItemModel): Promise<DbIncludedItemModel> {
            return makeFakeUpdatedDbIncludedItemModel();
        }
    }
    return new UpdateIncludedItemRepositoryStub();
};

const makeLoadIncludedItensRepository = (): LoadIncludedItensRepository => {
    class LoadIncludedItensRepositoryStub implements LoadIncludedItensRepository {
        async load(servicoId: number): Promise<DbIncludedItemModel[]> {
            return mockFakeDbIncludedItemModelList();
        }
    }
    return new LoadIncludedItensRepositoryStub();
};

const makeSaveIncludedItensRepository = (): SaveIncludedItensRepository => {
    class SaveIncludedItensRepositoryStub implements SaveIncludedItensRepository {
        async save(itens: SaveIncludedItemModel[]): Promise<DbIncludedItemModel[]> {
            return [mockFakeDbIncludedItemModel()];
        }
    }
    return new SaveIncludedItensRepositoryStub();
};

const makeDeleteIncludedItemRepository = (): DeleteIncludedItemRepository => {
    class DeleteIncludedItemRepositoryStub implements DeleteIncludedItemRepository {
        async delete(id: number): Promise<void> {
            return Promise.resolve();
        }
    }
    return new DeleteIncludedItemRepositoryStub();
};

const makeUpdateNotaFiscalRepository = (): UpdateNotaFiscalRepository => {
    class UpdateNotaFiscalRepositoryStub implements UpdateNotaFiscalRepository {
        update(idServico: number, status: boolean): Promise<boolean> {
            return Promise.resolve(false);
        }
    }
    return new UpdateNotaFiscalRepositoryStub();
};

const makeUpdateServiceMechanicsRepository = (): UpdateServiceMechanicsRepository => {
    class UpdateServiceMechanicsRepositoryStub implements UpdateServiceMechanicsRepository {
        update(servico: number, mechanics: AddMechanicsModel): Promise<DbMechanicModel[]> {
            return Promise.resolve(mockFakeDbMechanicModelList());
        }
    }
    return new UpdateServiceMechanicsRepositoryStub();
};

const makeCancelBillingIntegration = (): CancelBillingIntegration => {
    class CancelBillingIntegrationStub implements CancelBillingIntegration {
        async cancel(code: string): Promise<void> {
            return Promise.resolve();
        }
    }
    return new CancelBillingIntegrationStub();
};

const makeSut = (): SutTypes => {
    const updateServicoRepositoryStub = makeUpdateServicoRepository();
    const loadClienteByIdServicoRepositoryStub = makeLoadClienteByIdServicoRepository();
    const updateIncludedItemRepositoryStub = makeUpdateIncludedItemRepository();
    const loadIncludedItensRepositoryStub = makeLoadIncludedItensRepository();
    const saveIncludedItensRepositoryStub = makeSaveIncludedItensRepository();
    const deleteIncludedItemRepositoryStub = makeDeleteIncludedItemRepository();
    const loadNotaFiscalByIdServicoRepositoryStub = makeLoadNotaFiscalByIdServicoRepository();
    const updateNotaFiscalRepositoryStub = makeUpdateNotaFiscalRepository();
    const updateServiceMechanicsRepositoryStub = makeUpdateServiceMechanicsRepository();
    const updateCarroRepositoryStub = makeUpdateCarroRepository({
        ...mockFakeDbCarroModel(),
        quilometragem: makeFakeUpdatedServicoModel().quilometragem
    });
    const cancelBillingIntegrationStub = makeCancelBillingIntegration();
    const saveServicoBillingStub = makeSaveServicoBilling();
    const transactionManagerStub = makeTransactionManager();
    const redisCacheRepositoryStub = makeRedisCacheRepository();

    const sut = new DbUpdateServico(
        updateServicoRepositoryStub,
        loadClienteByIdServicoRepositoryStub,
        updateIncludedItemRepositoryStub,
        loadIncludedItensRepositoryStub,
        saveIncludedItensRepositoryStub,
        deleteIncludedItemRepositoryStub,
        loadNotaFiscalByIdServicoRepositoryStub,
        updateNotaFiscalRepositoryStub,
        updateServiceMechanicsRepositoryStub,
        updateCarroRepositoryStub,
        cancelBillingIntegrationStub,
        saveServicoBillingStub,
        redisCacheRepositoryStub,
        transactionManagerStub
    );
    return {
        updateServicoRepositoryStub,
        loadClienteByIdServicoRepositoryStub,
        updateIncludedItemRepositoryStub,
        loadIncludedItensRepositoryStub,
        deleteIncludedItemRepositoryStub,
        loadNotaFiscalByIdServicoRepositoryStub,
        updateNotaFiscalRepositoryStub,
        updateServiceMechanicsRepositoryStub,
        updateCarroRepositoryStub,
        cancelBillingIntegrationStub,
        saveServicoBillingStub,
        redisCacheRepositoryStub,
        transactionManagerStub,
        sut
    };
};

const makeFakeUpdatedDbServicoModel = (): DbServicoModel => ({ ...mockFakeDbServicoModel(), descricao: 'updated' });

const makeFakeUpdatedServicoModel = (): ServicoModel => ({
    ...mockFakeServicoModel(),
    descricao: 'updated',
    itens: [
        {
            nome: makeFakeUpdatedDbIncludedItemModel().nome,
            valor: makeFakeUpdatedDbIncludedItemModel().valor_por_unidade,
            total: makeFakeUpdatedDbIncludedItemModel().valor_total,
            marca: makeFakeUpdatedDbIncludedItemModel().marca,
            id: makeFakeUpdatedDbIncludedItemModel().peca_id,
            quantidade: makeFakeUpdatedDbIncludedItemModel().quantidade
        }
    ],
    nota: false,
    mecanicos: mockFakeMechanicModelList()
});

const makeFakeUpdatedDbIncludedItemModel = (): DbIncludedItemModel => ({
    ...mockFakeDbIncludedItemModel(),
    quantidade: 100
});
