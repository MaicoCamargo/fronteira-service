import { IntegrationSaveServicoBilling } from './integration-save-servico-billing';
import { SaveServicoBillingParams } from '@/data/protocols/servico/save-servico-billing';
import {
    SaveSimpleBillingIntegration,
    SaveSimpleBillingIntegrationModel
} from '@/data/protocols/client/billing-service/save-simple-billing-integration';
import {
    LoadAuthDetailIntegration,
    LoadAuthDetailIntegrationModel
} from '@/data/protocols/client/auth-service/load-auth-detail-integration';
import { LoadProfileByUsernameRepository } from '@/data/protocols/db/profile/load-profile-by-username-repository';
import { IntegrationLoadSimpleBillingModel } from '@/data/models/integration-load-simple-billing-model';
import { Wrapper } from '@/main/protocols/http-wrapper';
import { ENV } from '@/main/config/env';
import { HttpRequestScopeRepository } from '@/infra/http/request-scope-repository';
import { PaymentStatus, PaymentType } from '@/domain/usecases/servico/add-servico';
import { makeIntegrationLoadSimpleBillingModel } from '../../../../tests/mock/mock-integration-load-simple-billing-model';
import { makeLoadAuthDetailIntegrationModel } from '../../../../tests/mock/mock-load-auth-detail-integration';
import { makeLoadProfileByUsernameRepository } from '../../../../tests/mock/mock-load-profile-by-username-repository';
import { mockSpyHttpRequestScopeAuthorization } from '../../../../tests/mock/mock-http-request-scope';
import { mockFakeDbProfileModel } from '../../../../tests/mock/mock-profile';
import { mockFakeServicoModel } from '../../../../tests/mock/mock-servico';
import { throwError } from '../../../../tests/helper/test-helper';

const makeParams = (): SaveServicoBillingParams => ({
    servicoId: 1,
    clienteId: 2,
    carroId: 3,
    valor: 100,
    description: 'any description',
    payments: [{ installments: 1, value: 100, status: PaymentStatus.COMPLETED, type: PaymentType.CREDIT_CARD }]
});

describe('IntegrationSaveServicoBilling', () => {
    beforeAll(() => {
        mockSpyHttpRequestScopeAuthorization();
    });

    test('Deve carregar os detalhes de autenticação com o token da requisição', async () => {
        const { sut, loadAuthDetailIntegrationStub } = makeSut();
        const spy = jest.spyOn(loadAuthDetailIntegrationStub, 'load');
        await sut.save(makeParams());
        expect(spy).toHaveBeenCalledWith('any_token');
    });

    test('Deve carregar o perfil pelo username do usuário autenticado', async () => {
        const { sut, loadProfileByUsernameRepositoryStub } = makeSut();
        const spy = jest.spyOn(loadProfileByUsernameRepositoryStub, 'loadByUsername');
        await sut.save(makeParams());
        expect(spy).toHaveBeenCalledWith(makeLoadAuthDetailIntegrationModel().username);
    });

    test('Deve chamar SaveSimpleBillingIntegration com os valores corretos', async () => {
        const { sut, saveSimpleBillingIntegrationStub } = makeSut();
        const spy = jest.spyOn(saveSimpleBillingIntegrationStub, 'save');
        await sut.save(makeParams());
        expect(spy).toHaveBeenCalledWith({
            service: Number(ENV.SERVICE.ID),
            user: mockFakeDbProfileModel().id_profile,
            name: 'Fronteira service:2:3:100',
            order: '1',
            description: 'any description',
            amount: 100,
            payments: makeParams().payments
        });
    });

    test('Deve enviar pagamentos vazios quando não forem informados', async () => {
        const { sut, saveSimpleBillingIntegrationStub } = makeSut();
        const spy = jest.spyOn(saveSimpleBillingIntegrationStub, 'save');
        const { payments, description, ...params } = makeParams();
        await sut.save(params);
        expect(spy).toHaveBeenCalledWith(expect.objectContaining({ payments: [], description: undefined }));
    });

    test('Deve retornar o billing mapeado a partir da integração', async () => {
        const { sut } = makeSut();
        const result = await sut.save(makeParams());
        expect(result).toEqual(mockFakeServicoModel().billing);
    });

    test('Deve lançar uma exceção se SaveSimpleBillingIntegration lançar uma exceção', async () => {
        const { sut, saveSimpleBillingIntegrationStub } = makeSut();
        jest.spyOn(saveSimpleBillingIntegrationStub, 'save').mockImplementationOnce(throwError);
        await expect(sut.save(makeParams())).rejects.toThrow();
    });

    test('Deve lançar uma exceção se LoadAuthDetailIntegration lançar uma exceção', async () => {
        const { sut, loadAuthDetailIntegrationStub } = makeSut();
        jest.spyOn(loadAuthDetailIntegrationStub, 'load').mockImplementationOnce(throwError);
        await expect(sut.save(makeParams())).rejects.toThrow();
    });
});

const makeSaveSimpleBillingIntegration = (): SaveSimpleBillingIntegration => {
    class SaveSimpleBillingIntegrationStub implements SaveSimpleBillingIntegration {
        async save(billing: SaveSimpleBillingIntegrationModel): Promise<Wrapper<IntegrationLoadSimpleBillingModel>> {
            return { content: makeIntegrationLoadSimpleBillingModel() };
        }
    }
    return new SaveSimpleBillingIntegrationStub();
};

const makeLoadAuthDetailIntegration = (): LoadAuthDetailIntegration => {
    class LoadAuthDetailIntegrationStub implements LoadAuthDetailIntegration {
        async load(token: string): Promise<Wrapper<LoadAuthDetailIntegrationModel>> {
            return { content: makeLoadAuthDetailIntegrationModel() };
        }
    }
    return new LoadAuthDetailIntegrationStub();
};

interface SutTypes {
    sut: IntegrationSaveServicoBilling;
    saveSimpleBillingIntegrationStub: SaveSimpleBillingIntegration;
    loadAuthDetailIntegrationStub: LoadAuthDetailIntegration;
    loadProfileByUsernameRepositoryStub: LoadProfileByUsernameRepository;
}

const makeSut = (): SutTypes => {
    const saveSimpleBillingIntegrationStub = makeSaveSimpleBillingIntegration();
    const loadAuthDetailIntegrationStub = makeLoadAuthDetailIntegration();
    const loadProfileByUsernameRepositoryStub = makeLoadProfileByUsernameRepository();
    const sut = new IntegrationSaveServicoBilling(
        saveSimpleBillingIntegrationStub,
        loadAuthDetailIntegrationStub,
        loadProfileByUsernameRepositoryStub,
        new HttpRequestScopeRepository()
    );
    return {
        sut,
        saveSimpleBillingIntegrationStub,
        loadAuthDetailIntegrationStub,
        loadProfileByUsernameRepositoryStub
    };
};
