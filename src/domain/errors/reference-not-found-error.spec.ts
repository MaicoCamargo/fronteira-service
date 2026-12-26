import { ReferenceNotFoundError } from '@/domain/errors/reference-not-found-error';

describe('ReferenceNotFoundError', () => {
    test('mensagem traz o nome do registro, sem o id nem o sufixo _id', () => {
        expect(new ReferenceNotFoundError('carro_id').message).toBe('carro nao encontrado');
        expect(new ReferenceNotFoundError('peca_id').message).toBe('peca nao encontrado');
    });
});
