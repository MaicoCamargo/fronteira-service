import { ReferenceNotFoundError } from '@/domain/errors/reference-not-found-error';
import { DbAddServico } from './db-add-servico';
import { KnexHelper } from '@/infra/db/pg/helpers/knex-helper';
import { KnexTransactionManager } from '@/infra/db/pg/knex-transaction-manager';
import { ServicoPgRepository } from '@/infra/db/pg/servico-pg-repository';
import { IncludedItemPgRepository } from '@/infra/db/pg/included-item-pg-repository';
import { NotaFiscalPgRepository } from '@/infra/db/pg/nota-fiscal-pg-repository';
import { MechanicPgRepository } from '@/infra/db/pg/mechanic-pg-repository';
import { CarroPgRepository } from '@/infra/db/pg/carro-pg-repository';
import { SaveServicoBilling } from '@/data/protocols/servico/save-servico-billing';
import { ScanAndDeleteCacheRepository } from '@/data/protocols/cache/scan-and-delete-cache-repository';
import { AddServicoParams } from '@/domain/usecases/servico/add-servico';
import { DbCarroModel } from '@/data/models/db-carro-model';
import { ItemPgRepository } from '@/infra/db/pg/item-pg-repository';
import { DbItemModel } from '@/data/models/db-item-model';
import { DbProfileModel } from '@/data/models/db-profile-model';
import { makePgCarroCreate } from '../../../../tests/mock/mock-db-carro';
import { makeProfileCreate } from '../../../../tests/mock/mock-db-profile';
import { mockFakeSaveItemModel } from '../../../../tests/mock/mock-item';
import { mockFakeAddItemParams } from '../../../../tests/mock/mock-included-itens';
import { mockFakeAddServicoParams } from '../../../../tests/mock/mock-servico';
import { makeSaveServicoBilling } from '../../../../tests/mock/mock-save-servico-billing';

describe('DbAddServico com banco real e transação', () => {
    let carro: DbCarroModel;
    let item: DbItemModel;
    let mecanico: DbProfileModel;

    beforeEach(async () => {
        await KnexHelper.forTenant().table('nota_fiscal').del();
        await KnexHelper.forTenant().table('servico_peca').del();
        await KnexHelper.forTenant().table('servico_mecanico').del();
        await KnexHelper.forTenant().table('servico').del();
        await KnexHelper.forTenant().table('cliente_carro').del();
        await KnexHelper.forTenant().table('carro').del();
        await KnexHelper.forTenant().table('item').del();
        await KnexHelper.forTenant().table('profile_position').del();
        await KnexHelper.forTenant().table('profile').del();
        carro = (await makePgCarroCreate())[0];
        item = await new ItemPgRepository().save(mockFakeSaveItemModel());
        mecanico = (await makeProfileCreate())[0];
    });

    afterAll(async () => {
        await KnexHelper.destroy();
    });

    const makeParams = (): AddServicoParams => ({
        ...mockFakeAddServicoParams(),
        itens: [{ ...mockFakeAddItemParams(), id: item.id_peca }],
        mechanics: [mecanico.id_profile],
        carro: { ...mockFakeAddServicoParams().carro, id: carro.id_carro },
        quilometragem: carro.quilometragem + 500
    });

    const makeSut = (billing: SaveServicoBilling): DbAddServico => {
        const notaFiscal = new NotaFiscalPgRepository();
        const cache: ScanAndDeleteCacheRepository = { scanAndDelete: async () => undefined };
        return new DbAddServico(
            new ServicoPgRepository(),
            new IncludedItemPgRepository(),
            notaFiscal,
            notaFiscal,
            new MechanicPgRepository(),
            new CarroPgRepository(),
            billing,
            cache,
            new KnexTransactionManager()
        );
    };

    test('Deve persistir serviço, nota fiscal e quilometragem quando tudo der certo', async () => {
        const params = makeParams();
        await makeSut(makeSaveServicoBilling()).add(params);
        expect(await KnexHelper.forTenant().table('servico')).toHaveLength(1);
        expect(await KnexHelper.forTenant().table('nota_fiscal')).toHaveLength(1);
        expect(await KnexHelper.forTenant().table('servico_peca')).toHaveLength(1);
        expect(await KnexHelper.forTenant().table('servico_mecanico')).toHaveLength(1);
        const [updated] = await KnexHelper.forTenant().table('carro').where({ id_carro: carro.id_carro });
        expect(updated.quilometragem).toBe(params.quilometragem);
    });

    test('Não deve deixar nada no banco quando o billing falhar', async () => {
        const billing = makeSaveServicoBilling();
        jest.spyOn(billing, 'save').mockRejectedValueOnce(new Error('billing down'));
        await expect(makeSut(billing).add(makeParams())).rejects.toThrow('billing down');
        expect(await KnexHelper.forTenant().table('servico')).toHaveLength(0);
        expect(await KnexHelper.forTenant().table('nota_fiscal')).toHaveLength(0);
        expect(await KnexHelper.forTenant().table('servico_peca')).toHaveLength(0);
        expect(await KnexHelper.forTenant().table('servico_mecanico')).toHaveLength(0);
        const [unchanged] = await KnexHelper.forTenant().table('carro').where({ id_carro: carro.id_carro });
        expect(unchanged.quilometragem).toBe(carro.quilometragem);
    });

    test('Deve lancar ReferenceNotFoundError e nao persistir nada quando o carro nao existir', async () => {
        const params = { ...makeParams(), carro: { ...makeParams().carro, id: 999999 } };
        const promise = makeSut(makeSaveServicoBilling()).add(params);
        await expect(promise).rejects.toBeInstanceOf(ReferenceNotFoundError);
        await expect(promise).rejects.toThrow('carro nao encontrado');
        expect(await KnexHelper.forTenant().table('servico')).toHaveLength(0);
    });

    test('Deve lancar ReferenceNotFoundError e nao persistir nada quando um item nao existir', async () => {
        const params = { ...makeParams(), itens: [{ ...mockFakeAddItemParams(), id: 999999 }] };
        await expect(makeSut(makeSaveServicoBilling()).add(params)).rejects.toBeInstanceOf(ReferenceNotFoundError);
        expect(await KnexHelper.forTenant().table('servico')).toHaveLength(0);
        expect(await KnexHelper.forTenant().table('nota_fiscal')).toHaveLength(0);
    });
});
