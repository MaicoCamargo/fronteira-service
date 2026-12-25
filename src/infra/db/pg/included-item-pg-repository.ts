import {
    SaveIncludedItemModel,
    SaveIncludedItensRepository
} from '@/data/protocols/db/servico/included-item/save-included-itens-repository';
import { DbIncludedItemModel } from '@/data/models/db-included-item-model';
import { KnexHelper } from '@/infra/db/pg/helpers/knex-helper';
import { LoadIncludedItensRepository } from '@/data/protocols/db/servico/included-item/load-included-itens-repository';
import {
    UpdateIncludedItemModel,
    UpdateIncludedItemRepository
} from '@/data/protocols/db/servico/included-item/update-included-item-repository';
import { mapper } from '@/infra/db/pg/helpers/mapper';
import { DeleteIncludedItemRepository } from '@/data/protocols/db/servico/included-item/delete-included-item-repository';

export class IncludedItemPgRepository
    implements
        SaveIncludedItensRepository,
        LoadIncludedItensRepository,
        UpdateIncludedItemRepository,
        DeleteIncludedItemRepository
{
    async save(itens: SaveIncludedItemModel[]): Promise<DbIncludedItemModel[]> {
        return await (KnexHelper.forTenant().table('servico_peca').insert(itens).returning('*') as Promise<
            DbIncludedItemModel[]
        >);
    }

    async load(servicoId: number): Promise<DbIncludedItemModel[]> {
        return await (KnexHelper.forTenant()
            .table('servico_peca')
            .innerJoin('item', 'servico_peca.peca_id', 'item.id_peca')
            .where({ servico_id: servicoId })
            .whereNull('servico_peca.dh_exclusion')
            .orderBy('nome')
            .select([
                'id_servico_peca',
                'quantidade',
                'valor_por_unidade',
                'nome',
                'marca',
                'valor_total',
                'peca_id'
            ]) as Promise<DbIncludedItemModel[]>);
    }

    async update(model: UpdateIncludedItemModel): Promise<DbIncludedItemModel> {
        const result = await KnexHelper.forTenant()
            .table('servico_peca')
            .update({ ...model, last_updated: new Date(), dh_exclusion: null })
            .where({ peca_id: model.peca_id, servico_id: model.servico_id })
            .returning('*');

        return mapper(result);
    }

    async delete(pecaId: number, servicoId: number): Promise<void> {
        await KnexHelper.forTenant()
            .table('servico_peca')
            .update({ last_updated: new Date(), dh_exclusion: new Date() })
            .where({ peca_id: pecaId, servico_id: servicoId });
    }
}
