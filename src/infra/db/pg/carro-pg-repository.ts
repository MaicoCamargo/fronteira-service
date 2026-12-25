import { AddCarroModel, SaveCarroRepository } from '@/data/protocols/db/carro/save-carro-repository';
import { DbCarroModel } from '@/data/models/db-carro-model';
import { KnexHelper } from '@/infra/db/pg/helpers/knex-helper';
import { mapper } from '@/infra/db/pg/helpers/mapper';
import { LoadCarroByIdParams, LoadCarroByIdRepository } from '@/data/protocols/db/carro/load-carro-by-id-repository';
import { UpdateCarroModel, UpdateCarroRepository } from '@/data/protocols/db/carro/update-carro-repository';
import { LoadCarroByClienteIdRepository } from '@/data/protocols/db/carro/load-carro-by-cliente-id-repository';
import { DeleteCarroRepository } from '@/data/protocols/db/carro/delete-carro-repository';
import {
    TransferirCarrosModel,
    TransferirCarrosRepository
} from '@/data/protocols/db/carro/transferir-carros-repository';

export class CarroPgRepository
    implements
        SaveCarroRepository,
        LoadCarroByIdRepository,
        UpdateCarroRepository,
        LoadCarroByClienteIdRepository,
        DeleteCarroRepository,
        TransferirCarrosRepository
{
    async save(model: AddCarroModel, clienteId: number): Promise<DbCarroModel> {
        model.placa = this.upper(model.placa);
        const result: DbCarroModel[] = await KnexHelper.forTenant().table('carro').insert(model).returning('*');
        const map = mapper(result);
        await KnexHelper.forTenant().table('cliente_carro').insert({ cliente_id: clienteId, carro_id: map.id_carro });
        return Object.assign({}, map, { id: map.id_carro, quilometragem: map.quilometragem });
    }

    async loadById(params: LoadCarroByIdParams): Promise<DbCarroModel> {
        return (await KnexHelper.forTenant()
            .table('carro')
            .where({ ...params })
            .first()) as DbCarroModel;
    }

    async update(model: UpdateCarroModel): Promise<DbCarroModel> {
        model.placa = this.upper(model.placa);
        const result = await KnexHelper.forTenant()
            .table('carro')
            .where({ id_carro: model.id_carro })
            .update({ ...model, last_updated: new Date() })
            .returning('*');
        const map = mapper(result);
        return Object.assign({}, map, { id: map.id_carro, quilometragem: map.quilometragem });
    }

    async loadByClienteId(id: number): Promise<DbCarroModel[]> {
        return (await KnexHelper.forTenant()
            .table('carro')
            .leftJoin('cliente_carro', 'carro.id_carro', 'cliente_carro.carro_id')
            .where({ 'cliente_carro.cliente_id': id })
            .whereNull('carro.dh_exclusion')
            .whereNull('cliente_carro.dh_exclusion')
            .select(['carro.id_carro', 'placa', 'modelo', 'ano', 'cor', 'quilometragem'])) as DbCarroModel[];
    }

    async delete(id: number): Promise<void> {
        await KnexHelper.forTenant()
            .table('cliente_carro')
            .where({ carro_id: id })
            .update({ dh_exclusion: new Date() });
        await KnexHelper.forTenant().table('carro').where({ id_carro: id }).update({ dh_exclusion: new Date() });
    }

    async transferir(carros: TransferirCarrosModel[], clienteId: number): Promise<DbCarroModel[]> {
        for (const carro of carros) {
            await KnexHelper.forTenant()
                .table('cliente_carro')
                .where({ carro_id: carro.id })
                .update({ cliente_id: clienteId });
        }
        return await this.loadByClienteId(clienteId);
    }

    private upper(value: string): string {
        if (value) {
            return value.toUpperCase();
        }
        return value;
    }
}
