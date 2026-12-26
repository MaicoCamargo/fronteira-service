import { UpdateServicoController } from './update-servico-controller';
import { UpdateServico, UpdateServicoParams } from '@/domain/usecases/servico/update-servico';
import { ServicoModel } from '@/domain/models/servico-model';
import { badRequest, ok, serverError, unprocessableEntity } from '../../helpers/http';
import { ReferenceNotFoundError } from '@/domain/errors/reference-not-found-error';
import { InvalidParamError, MissingParamError } from '../../errors';
import { mockFakeServicoModel } from '../../../../tests/mock/mock-servico';

const makeBody = (): UpdateServicoParams => mockFakeServicoModel();
const makeRequest = (body = makeBody()): any => ({ params: { id: String(body.id) }, body });

describe('UpdateServicoController', () => {
    test('Deve chamar UpdateServico com o corpo da requisição', async () => {
        const { sut, updateServicoStub } = makeSut();
        const spy = jest.spyOn(updateServicoStub, 'update');
        await sut.handle(makeRequest());
        expect(spy).toHaveBeenCalledWith(makeBody());
    });

    test('Deve retornar 200 com o serviço atualizado', async () => {
        const { sut } = makeSut();
        expect(await sut.handle(makeRequest())).toEqual(ok(mockFakeServicoModel()));
    });

    test('Deve retornar 400 se o id não for informado', async () => {
        const { sut } = makeSut();
        const response = await sut.handle({ params: {}, body: makeBody() });
        expect(response).toEqual(badRequest(new MissingParamError('query param id')));
    });

    test('Deve retornar 400 se o id da rota for diferente do corpo', async () => {
        const { sut } = makeSut();
        const response = await sut.handle({ params: { id: '999' }, body: makeBody() });
        expect(response).toEqual(badRequest(new InvalidParamError('id')));
    });

    test.each([
        ['itens ausente', undefined],
        ['itens vazio', []]
    ])('Deve retornar 400 e não chamar UpdateServico quando %s', async (_, itens) => {
        const { sut, updateServicoStub } = makeSut();
        const spy = jest.spyOn(updateServicoStub, 'update');
        const response = await sut.handle(makeRequest({ ...makeBody(), itens }));
        expect(response).toEqual(badRequest(new MissingParamError('itens')));
        expect(spy).not.toHaveBeenCalled();
    });

    test('Deve retornar 422 se um registro referenciado nao existir', async () => {
        const { sut, updateServicoStub } = makeSut();
        const error = new ReferenceNotFoundError('peca_id', '10');
        jest.spyOn(updateServicoStub, 'update').mockRejectedValueOnce(error);
        const response = await sut.handle(makeRequest());
        expect(response).toEqual(unprocessableEntity(error));
        expect(response.statusCode).toBe(422);
    });

    test('Deve retornar 500 se UpdateServico lançar uma exceção', async () => {
        const { sut, updateServicoStub } = makeSut();
        const error = new Error('any');
        jest.spyOn(updateServicoStub, 'update').mockRejectedValueOnce(error);
        expect(await sut.handle(makeRequest())).toEqual(serverError(error));
    });
});

const makeSut = (): { sut: UpdateServicoController; updateServicoStub: UpdateServico } => {
    class UpdateServicoStub implements UpdateServico {
        async update(params: UpdateServicoParams): Promise<ServicoModel> {
            return mockFakeServicoModel();
        }
    }
    const updateServicoStub = new UpdateServicoStub();
    return { sut: new UpdateServicoController(updateServicoStub), updateServicoStub };
};
