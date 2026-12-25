import {
    SaveSimpleBillingIntegration,
    SaveSimpleBillingIntegrationModel
} from '@/data/protocols/client/billing-service/save-simple-billing-integration';
import { AxiosRequestConfig } from 'axios';
import { AxiosHelper } from '@/infra/integration/axios-helper';
import {
    LoadBillingsIntegration,
    LoadBillingsIntegrationParams
} from '@/data/protocols/client/billing-service/load-billings-integration';
import { IntegrationLoadSimpleBillingModel } from '@/data/models/integration-load-simple-billing-model';
import { Wrapper } from '@/main/protocols/http-wrapper';
import { ENV } from '@/main/config/env';
import {
    UpdateBillingPaymentIntegration,
    UpdateBillingPaymentIntegrationModel
} from '@/data/protocols/client/billing-service/update-billing-payment-integration';
import { LoadBillingByOrderIdIntegration } from '@/data/protocols/client/billing-service/load-billing-by-order-id-integration';
import { UpdateSimpleBillingIntegration } from '@/data/protocols/client/billing-service/update-simple-billing-integration';
import { httpRequestScope } from '@/infra/http/http-request-scope';
import { CancelBillingIntegration } from '@/data/protocols/client/billing-service/cancel-billing-integration';
import { DeleteBillingIntegration } from '@/data/protocols/client/billing-service/delete-billing-integration';

export class BillingServiceIntegration
    implements
        SaveSimpleBillingIntegration,
        LoadBillingsIntegration,
        UpdateBillingPaymentIntegration,
        LoadBillingByOrderIdIntegration,
        UpdateSimpleBillingIntegration,
        CancelBillingIntegration,
        DeleteBillingIntegration
{
    constructor(private readonly axios: AxiosHelper) {}

    async save(data: SaveSimpleBillingIntegrationModel): Promise<Wrapper<IntegrationLoadSimpleBillingModel>> {
        return await this.axios.post('/billings/simple', data, this.config());
    }

    async load(
        loadBillingsIntegrationParams: LoadBillingsIntegrationParams
    ): Promise<Wrapper<IntegrationLoadSimpleBillingModel[]>> {
        if (loadBillingsIntegrationParams.page) {
            loadBillingsIntegrationParams.page = loadBillingsIntegrationParams.page - 1;
        }
        return await this.axios.get(
            `/billings/service/${ENV.SERVICE.ID}`,
            loadBillingsIntegrationParams,
            this.config()
        );
    }

    async updatePayment(
        payment: UpdateBillingPaymentIntegrationModel
    ): Promise<Wrapper<IntegrationLoadSimpleBillingModel>> {
        return await this.axios.put('/payments', payment, this.config());
    }

    async loadByOrderId(order: number): Promise<Wrapper<IntegrationLoadSimpleBillingModel[]>> {
        return await this.axios.get(`/billings/order/${order}`, undefined, this.config());
    }

    async update(
        code: string,
        billing: SaveSimpleBillingIntegrationModel
    ): Promise<Wrapper<IntegrationLoadSimpleBillingModel>> {
        return await this.axios.put(`/billings/code/${code}`, billing, this.config());
    }

    async cancel(code: string): Promise<void> {
        return await this.axios.patch(`/billings/${code}/cancel`, undefined, this.config());
    }

    async delete(code: number): Promise<void> {
        return await this.axios.delete(`/billings/order/${code}`, this.config());
    }

    // header por requisicao: o AxiosHelper e singleton, headers globais vazariam entre tenants concorrentes
    private config(): AxiosRequestConfig {
        return { headers: { 'X-Client-ID': httpRequestScope.getStore()?.clientId } };
    }
}
