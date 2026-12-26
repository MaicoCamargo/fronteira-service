import { KnexTransactionManager } from './knex-transaction-manager';
import { KnexHelper } from '@/infra/db/pg/helpers/knex-helper';
import { ItemPgRepository } from '@/infra/db/pg/item-pg-repository';
import { mockFakeSaveItemModel } from '../../../../tests/mock/mock-item';
import { ReferenceNotFoundError } from '@/domain/errors/reference-not-found-error';
import { transactionScope } from '@/infra/db/pg/helpers/knex-helper';

const countItens = async (nome: string): Promise<number> => {
    const rows = await KnexHelper.forTenant().table('item').where({ nome });
    return rows.length;
};

describe('KnexTransactionManager', () => {
    const itemRepository = new ItemPgRepository();
    const nome = 'tx_item';

    beforeEach(async () => {
        await KnexHelper.forTenant().table('item').where({ nome }).del();
    });

    afterAll(async () => {
        await KnexHelper.forTenant().table('item').where({ nome }).del();
        await KnexHelper.destroy();
    });

    test('Deve confirmar as escritas quando o trabalho resolver', async () => {
        const sut = new KnexTransactionManager();
        const result = await sut.run(async () => {
            await itemRepository.save({ ...mockFakeSaveItemModel(), nome });
            return 'ok';
        });
        expect(result).toBe('ok');
        expect(await countItens(nome)).toBe(1);
    });

    test('Deve desfazer todas as escritas e relançar o erro quando o trabalho rejeitar', async () => {
        const sut = new KnexTransactionManager();
        const promise = sut.run(async () => {
            await itemRepository.save({ ...mockFakeSaveItemModel(), nome });
            await itemRepository.save({ ...mockFakeSaveItemModel(), nome });
            throw new Error('boom');
        });
        await expect(promise).rejects.toThrow('boom');
        expect(await countItens(nome)).toBe(0);
    });

    test('Deve ser invisível para outras conexões até o commit', async () => {
        const sut = new KnexTransactionManager();
        await sut.run(async () => {
            await itemRepository.save({ ...mockFakeSaveItemModel(), nome });
            const outside = await transactionScope.exit(async () => await countItens(nome));
            expect(outside).toBe(0);
        });
        expect(await countItens(nome)).toBe(1);
    });

    test('Deve fazer chamadas aninhadas participarem da mesma transação', async () => {
        const sut = new KnexTransactionManager();
        const promise = sut.run(async () => {
            await sut.run(async () => {
                await itemRepository.save({ ...mockFakeSaveItemModel(), nome });
            });
            throw new Error('boom');
        });
        await expect(promise).rejects.toThrow('boom');
        expect(await countItens(nome)).toBe(0);
    });

    test('Não deve vazar a transação para fora do trabalho', async () => {
        const sut = new KnexTransactionManager();
        await sut.run(async () => undefined);
        await itemRepository.save({ ...mockFakeSaveItemModel(), nome });
        expect(await countItens(nome)).toBe(1);
    });

    test('Deve traduzir violacao de chave estrangeira em ReferenceNotFoundError e desfazer as escritas', async () => {
        const sut = new KnexTransactionManager();
        const promise = sut.run(async () => {
            await itemRepository.save({ ...mockFakeSaveItemModel(), nome });
            await KnexHelper.forTenant().table('servico_peca').insert({ servico_id: 999999, peca_id: 999999 });
        });
        await expect(promise).rejects.toBeInstanceOf(ReferenceNotFoundError);
        expect(await countItens(nome)).toBe(0);
    });

    test('Nao deve traduzir outros erros', async () => {
        const sut = new KnexTransactionManager();
        await expect(
            sut.run(async () => {
                throw new Error('outro erro');
            })
        ).rejects.toThrow('outro erro');
    });
});
