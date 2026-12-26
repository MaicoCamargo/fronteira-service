import { SaveServicoController } from './save-servico-controller';
import { AddServico, AddServicoParams } from '@/domain/usecases/servico/add-servico';
import { ServicoModel } from '@/domain/models/servico-model';
import { Wrapper } from '@/main/protocols/http-wrapper';
import { badRequest, ok, serverError, unprocessableEntity } from '../../helpers/http';
import { ReferenceNotFoundError } from '@/domain/errors/reference-not-found-error';
import { MissingParamError } from '../../errors';
import { mockFakeAddServicoParams, mockFakeServicoModel } from '../../../../tests/mock/mock-servico';

describe('SaveServicoController', () => {
    test('Deve chamar AddServico com o corpo da requisição', async () => {
        const { sut, addServicoStub } = makeSut();
        const spy = jest.spyOn(addServicoStub, 'add');
        await sut.handle({ body: mockFakeAddServicoParams() });
        expect(spy).toHaveBeenCalledWith(mockFakeAddServicoParams());
    });

    test('Deve retornar 200 com o serviço criado', async () => {
        const { sut } = makeSut();
        const response = await sut.handle({ body: mockFakeAddServicoParams() });
        expect(response).toEqual(ok({ content: mockFakeServicoModel() }));
    });

    test.each([
        ['itens ausente', undefined],
        ['itens vazio', []]
    ])('Deve retornar 400 e não chamar AddServico quando %s', async (_, itens) => {
        const { sut, addServicoStub } = makeSut();
        const spy = jest.spyOn(addServicoStub, 'add');
        const response = await sut.handle({ body: { ...mockFakeAddServicoParams(), itens } });
        expect(response).toEqual(badRequest(new MissingParamError('itens')));
        expect(response.statusCode).toBe(400);
        expect(spy).not.toHaveBeenCalled();
    });

    test('Deve retornar 422 se um registro referenciado nao existir', async () => {
        const { sut, addServicoStub } = makeSut();
        const error = new ReferenceNotFoundError('carro_id', '31');
        jest.spyOn(addServicoStub, 'add').mockRejectedValueOnce(error);
        const response = await sut.handle({ body: mockFakeAddServicoParams() });
        expect(response).toEqual(unprocessableEntity(error));
        expect(response.statusCode).toBe(422);
    });

    test('Deve retornar 500 se AddServico lançar uma exceção', async () => {
        const { sut, addServicoStub } = makeSut();
        const error = new Error('any');
        jest.spyOn(addServicoStub, 'add').mockRejectedValueOnce(error);
        const response = await sut.handle({ body: mockFakeAddServicoParams() });
        expect(response).toEqual(serverError(error));
    });
});

const makeSut = (): { sut: SaveServicoController; addServicoStub: AddServico } => {
    class AddServicoStub implements AddServico {
        async add(params: AddServicoParams): Promise<Wrapper<ServicoModel>> {
            return { content: mockFakeServicoModel() };
        }
    }
    const addServicoStub = new AddServicoStub();
    return { sut: new SaveServicoController(addServicoStub), addServicoStub };
};
