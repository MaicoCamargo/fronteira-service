import { Knex } from 'knex';
import { LoadServicosDbFilter, LoadServicosRepository } from '@/data/protocols/db/servico/load-servicos-repository';
import { Wrapper } from '@/main/protocols/http-wrapper';
import { DbServicoModel } from '@/data/models/db-servico-model';
import { KnexHelper } from '@/infra/db/pg/helpers/knex-helper';
import { knexPaginateAdapter } from '@/main/adapters/knex-paginate-adapter';
import { SaveServicoModel, SaveServicoRepository } from '@/data/protocols/db/servico/save-servico-repository';
import { mapper } from '@/infra/db/pg/helpers/mapper';
import { UpdateServicoModel, UpdateServicoRepository } from '@/data/protocols/db/servico/update-servico-repository';
import { DeleteServicoRepository } from '@/data/protocols/db/servico/delete-servico-repository';
import { Filter } from '@/main/protocols/filter';
import { LoadOrderByIdRepository } from '@/data/protocols/db/servico/load-order-by-id-repository';
import { MomentAdapter } from '@/main/adapters/moment-adapter';

export class ServicoPgRepository
    implements
        LoadServicosRepository,
        SaveServicoRepository,
        UpdateServicoRepository,
        DeleteServicoRepository,
        LoadOrderByIdRepository
{
    async load(filters?: Filter<LoadServicosDbFilter>): Promise<Wrapper<DbServicoModel[]>> {
        let query: Knex.QueryBuilder;
        if (filters?.params) {
            query = KnexHelper.forTenant()
                .table('servico')
                .select([
                    'id_servico',
                    'valor',
                    'descricao',
                    'data',
                    'quilometragem',
                    'last_updated',
                    'carro_id',
                    'codigo'
                ])
                .whereNull('dh_exclusion');
            if (filters.params.startDate) {
                const startOfDay = `${MomentAdapter.format(filters.params.startDate)}T00:00:00.000Z`;
                query = query.andWhere('data', '>=', startOfDay);
            }
            if (filters.params.endDate) {
                const endOfDay = `${MomentAdapter.format(filters.params.endDate)}T23:59:59.599Z`;
                query = query.andWhere('data', '<=', endOfDay);
            }
            if (filters.params.clientes) {
                const carroQuery = await KnexHelper.forTenant()
                    .table('cliente_carro')
                    .whereIn('cliente_id', filters?.params?.clientes)
                    .whereNull('dh_exclusion')
                    .returning('carro_id');
                const carros = carroQuery.map((row) => row.carro_id);
                query = query.andWhere('carro_id', 'in', carros);
            }
            if (filters.params.cliente) {
                const clienteQuery = await KnexHelper.forTenant()
                    .table('cliente')
                    .rightJoin('cliente_carro', 'cliente_id', '=', 'id_cliente')
                    .andWhereILike('nome', `%${filters.params.cliente}%`)
                    .select('cliente_carro.carro_id');
                const carros = clienteQuery.map((row) => row.carro_id);
                query = query.andWhere('carro_id', 'in', carros);
            }
            if (filters.params.placa) {
                const carroQuery = await KnexHelper.forTenant()
                    .table('carro')
                    .rightJoin('cliente_carro', 'id_carro', '=', 'carro_id')
                    .andWhereILike('placa', `%${filters.params.placa}%`)
                    .select('carro_id');
                const carros = carroQuery.map((row) => row.carro_id);
                query = query.andWhere('carro_id', 'in', carros);
            }
            if (filters.params.modelo) {
                const carroQuery = await KnexHelper.forTenant()
                    .table('carro')
                    .rightJoin('cliente_carro', 'id_carro', '=', 'carro_id')
                    .andWhereILike('modelo', `%${filters.params.modelo}%`)
                    .select('id_carro');
                const carros = carroQuery.map((row) => row.id_carro);
                query = query.andWhere('carro_id', 'in', carros);
            }
            if (filters.params.excluirServicoIds?.length) {
                // um unico binding (array literal) evita o limite de 65535 parametros do pg com listas grandes; ids ja validados como inteiros
                query = query.whereRaw('id_servico <> ALL(?::int[])', [
                    `{${filters.params.excluirServicoIds.join(',')}}`
                ]);
            }
            if (filters.params.code) {
                query = query.andWhere({ codigo: filters.params.code });
            }
        } else {
            query = KnexHelper.forTenant()
                .table('servico')
                .select([
                    'id_servico',
                    'valor',
                    'descricao',
                    'data',
                    'quilometragem',
                    'last_updated',
                    'carro_id',
                    'codigo'
                ])
                .whereNull('dh_exclusion');
        }
        query = query.orderBy('data', 'desc');
        return await knexPaginateAdapter(query, filters?.pageFilter);
    }

    async save(model: SaveServicoModel): Promise<DbServicoModel> {
        const { code, ...modelWithoutCode } = model;
        const saved = await KnexHelper.forTenant()
            .table('servico')
            .insert({ ...modelWithoutCode, codigo: code, data: new Date() })
            .returning(['id_servico', 'valor', 'descricao', 'data', 'quilometragem', 'last_updated', 'carro_id']);
        return mapper(saved);
    }

    async update(model: UpdateServicoModel): Promise<DbServicoModel> {
        const updated = await KnexHelper.forTenant()
            .table('servico')
            .where({ id_servico: model.id_servico })
            .update({ ...model, last_updated: new Date() })
            .returning(['id_servico', 'valor', 'descricao', 'data', 'quilometragem', 'last_updated', 'carro_id']);
        return mapper(updated);
    }

    async delete(id: number): Promise<void> {
        await KnexHelper.forTenant().table('servico').where({ id_servico: id }).update({ dh_exclusion: new Date() });
    }

    async loadById(id_servico: number): Promise<DbServicoModel> {
        const query = await KnexHelper.forTenant()
            .table<DbServicoModel>('servico')
            .select(['id_servico', 'valor', 'descricao', 'data', 'quilometragem', 'last_updated', 'carro_id', 'codigo'])
            .where({ id_servico });
        return mapper(query);
    }
}
