import { SaveServicoBilling, SaveServicoBillingParams } from '@/data/protocols/servico/save-servico-billing';
import {
    SaveSimpleBillingIntegration,
    SaveSimpleBillingIntegrationModel
} from '@/data/protocols/client/billing-service/save-simple-billing-integration';
import { LoadAuthDetailIntegration } from '@/data/protocols/client/auth-service/load-auth-detail-integration';
import { LoadProfileByUsernameRepository } from '@/data/protocols/db/profile/load-profile-by-username-repository';
import { RequestScopeRepository } from '@/data/protocols/scope/request-scope-repository';
import { BillingModel } from '@/domain/models/billing-model';
import { ENV } from '@/main/config/env';

export class IntegrationSaveServicoBilling implements SaveServicoBilling {
    constructor(
        private readonly saveSimpleBillingIntegration: SaveSimpleBillingIntegration,
        private readonly loadAuthDetailIntegration: LoadAuthDetailIntegration,
        private readonly loadProfileByUsernameRepository: LoadProfileByUsernameRepository,
        private readonly requestScopeRepository: RequestScopeRepository
    ) {}

    async save(params: SaveServicoBillingParams): Promise<BillingModel> {
        const userId = await this.loadUserId();
        const billing: SaveSimpleBillingIntegrationModel = {
            service: Number(ENV.SERVICE.ID),
            user: userId,
            name: `Fronteira service:${params.clienteId}:${params.carroId}:${params.valor}`,
            order: String(params.servicoId),
            description: params.description,
            amount: params.valor,
            payments: params.payments ?? []
        };
        const { content: saved } = await this.saveSimpleBillingIntegration.save(billing);
        return {
            id: saved.id,
            name: saved.name,
            order: String(params.servicoId),
            description: saved.description,
            amount: saved.amount,
            createdAt: saved.createdAt,
            payments: saved.payments.map((payment) => ({
                status: payment.status,
                type: payment.type,
                value: payment.value,
                expirationDate: payment.expirationDate,
                installment: payment.installment,
                installments: payment.installments
            })),
            status: saved.status,
            code: saved.code
        };
    }

    private async loadUserId(): Promise<number> {
        const jwt = this.requestScopeRepository.getStore().authorization;
        const { content: authDetail } = await this.loadAuthDetailIntegration.load(jwt);
        const profile = await this.loadProfileByUsernameRepository.loadByUsername(authDetail.username);
        return profile.id_profile;
    }
}
