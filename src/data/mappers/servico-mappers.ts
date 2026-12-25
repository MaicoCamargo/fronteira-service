import { DbCarroModel } from '@/data/models/db-carro-model';
import { DbMechanicModel } from '@/data/models/db-mechanic-model';
import { CarroModel } from '@/domain/models/carro-model';
import { MechanicModel } from '@/domain/models/mechanic-model';

export const toCarroModel = (db: DbCarroModel): CarroModel => ({
    id: db.id_carro,
    modelo: db.modelo,
    placa: db.placa,
    ano: db.ano,
    cor: db.cor,
    quilometragem: db.quilometragem
});

export const toMechanicModel = (db: DbMechanicModel): MechanicModel => ({
    id: db.id_mecanico,
    name: db.firstName
});
