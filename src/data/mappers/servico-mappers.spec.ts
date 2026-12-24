import { toCarroModel, toMechanicModel } from './servico-mappers';
import { mockFakeDbCarroModel } from '../../../tests/mock/mock-carro';
import { mockFakeDbMechanicModelList } from '../../../tests/mock/mock-mechanic';

describe('servico-mappers', () => {
    test('toCarroModel deve mapear DbCarroModel para CarroModel', () => {
        const db = mockFakeDbCarroModel();
        expect(toCarroModel(db)).toEqual({
            id: db.id_carro,
            modelo: db.modelo,
            placa: db.placa,
            ano: db.ano,
            cor: db.cor,
            quilometragem: db.quilometragem
        });
    });

    test('toMechanicModel deve mapear DbMechanicModel para MechanicModel', () => {
        const db = mockFakeDbMechanicModelList()[0];
        expect(toMechanicModel(db)).toEqual({ id: db.id_mecanico, name: db.firstName });
    });
});
