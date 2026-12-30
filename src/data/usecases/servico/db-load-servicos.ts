import { logger } from '@/utils/logger';
import {
    LoadBillingsIntegration,
    LoadBillingsIntegrationParams
} from '@/data/protocols/client/billing-service/load-billings-integration';
import { LoadServicos, LoadServicosParams } from '@/domain/usecases/servico/load-servicos';
import { Wrapper } from '@/main/protocols/http-wrapper';
import { IncludedItemModel, ServicoModel } from '@/domain/models/servico-model';
import { LoadServicosDbFilter, LoadServicosRepository } from '../../protocols/db/servico/load-servicos-repository';
import { LoadCarroByIdRepository } from '../../protocols/db/carro/load-carro-by-id-repository';
import { CarroModel } from '@/domain/models/carro-model';
import { LoadIncludedItensRepository } from '../../protocols/db/servico/included-item/load-included-itens-repository';
import { LoadClienteByIdServicoRepository } from '../../protocols/db/cliente/load-cliente-by-id-servico-repository';
import { Filter } from '@/main/protocols/filter';
import { LoadNotaFiscalByIdServicoRepository } from '@/data/protocols/db/servico/nota-fiscal/load-nota-fiscal-by-id-servico-repository';
import { LoadMechanicsByIdServicoRepository } from '@/data/protocols/db/mechanic/load-mechanics-by-id-servico-repository';
import { MechanicModel } from '@/domain/models/mechanic-model';
import { BillingModel } from '@/domain/models/billing-model';
import { LoadBillingByOrderIdIntegration } from '@/data/protocols/client/billing-service/load-billing-by-order-id-integration';
import { GetCacheRepository } from '@/data/protocols/cache/get-cache-repository';
import { SetCacheRepository } from '@/data/protocols/cache/set-cache-repository';
import { SERVICO_LIST_CACHE_KEY } from './servico-cache-key';
import { toCarroModel, toMechanicModel } from '@/data/mappers/servico-mappers';

// todos os status do billing menos PENDING (FAILED e REFUND nunca casam hoje); um status novo no billing precisa entrar aqui
export const STATUS_COBRANCA_NAO_PENDENTES = ['COMPLETED', 'FAILED', 'LATE', 'CANCELED', 'REFUND', 'IN_PROGRESS'];
// shortcut: teto de 100 x 1000 cobrancas, subir se a base passar disso (ou usar endpoint leve de order no billing)
const MAX_PAGINAS_BILLING = 1000;

export class DbLoadServicos implements LoadServicos {
    constructor(
        private readonly loadServicosRepository: LoadServicosRepository,
        private readonly loadCarroByIdRepository: LoadCarroByIdRepository,
        private readonly loadIncludedItensRepository: LoadIncludedItensRepository,
        private readonly loadClienteByIdServicoRepository: LoadClienteByIdServicoRepository,
        private readonly loadNotaFiscalByIdServicoRepository: LoadNotaFiscalByIdServicoRepository,
        private readonly loadMechanicsByIdServicoRepository: LoadMechanicsByIdServicoRepository,
        private readonly loadBillingByOrderIdIntegration: LoadBillingByOrderIdIntegration,
        private readonly getCacheRepository: GetCacheRepository,
        private readonly setCacheRepository: SetCacheRepository,
        private readonly loadBillingsIntegration: LoadBillingsIntegration
    ) {}

    async load(params?: LoadServicosParams): Promise<Wrapper<ServicoModel[]>> {
        const filters: Filter<LoadServicosDbFilter> = {};
        const apenasPendentes = params?.statusCobranca === 'PENDING';
        if (params) {
            const { page, size, statusCobranca, ...paramsWithoutPageFilter } = params;
            filters.params = paramsWithoutPageFilter;
            if (page && size) {
                filters.pageFilter = { page, size };
            }
        }
        // sem cache: o resultado depende de pagamentos que mudam no billing, e nada aqui invalida essa chave
        const cacheKey = this.generateCacheKey(params);
        const cached = apenasPendentes ? null : await this.getCacheRepository.get<Wrapper<ServicoModel[]>>(cacheKey);
        if (cached) {
            logger.info('usecase', `listar servicos: ${cached.content.length} carregados do cache`);
            return cached;
        }

        logger.info('usecase', 'listar servicos: cache vazio, buscando no banco');
        if (apenasPendentes) {
            filters.params.excluirServicoIds = await this.loadServicoIdsNaoPendentes();
        }
        const loaded = await this.loadServicosRepository.load(filters);
        logger.info('usecase', `listar servicos: ${loaded.content.length} carregados do banco`);
        const servicos: Array<Promise<ServicoModel>> = loaded.content.map(async (item) => ({
            lastUpdate: item.last_updated,
            id: item.id_servico,
            valor: item.valor,
            descricao: item.descricao,
            data: item.data,
            quilometragem: item.quilometragem,
            carro: await this.loadCarroById(item.carro_id),
            itens: await this.loadItens(item.id_servico),
            cliente: await this.loadCliente(item.id_servico),
            nota: await this.loadNotaFiscalByIdServicoRepository.load(item.id_servico),
            mecanicos: await this.loadMechanics(item.id_servico),
            billing: await this.loadBillingByOrderId(item.id_servico),
            code: item.codigo
        }));
        if (!apenasPendentes) {
            await this.setCacheRepository.set(cacheKey, {
                content: await Promise.all(servicos),
                pagination: loaded.pagination
            });
        }
        return { content: await Promise.all(servicos), pagination: loaded.pagination };
    }

    /** Ids dos servicos cuja cobranca existe e nao esta PENDING; quem fica de fora e PENDING ou nao tem cobranca. */
    private async loadServicoIdsNaoPendentes(): Promise<number[]> {
        const ids = new Set<number>();
        const params: LoadBillingsIntegrationParams = { status: STATUS_COBRANCA_NAO_PENDENTES.join(','), size: 100 };
        let lastPage = 1;
        for (let page = 1; page <= lastPage && page <= MAX_PAGINAS_BILLING; page++) {
            const wrapper = await this.loadBillingsIntegration.load({ ...params, page });
            wrapper.content
                .map((billing) => Number(billing.order))
                .filter(Number.isInteger)
                .forEach((id) => ids.add(id));
            lastPage = wrapper.pagination?.lastPage ?? 1;
        }
        return [...ids];
    }

    private async loadCarroById(id: number): Promise<CarroModel> {
        const model = await this.loadCarroByIdRepository.loadById({ id_carro: id });
        if (!model) return null;
        return toCarroModel(model);
    }

    private async loadItens(servicoId: number): Promise<IncludedItemModel[]> {
        const dbIncludedItens = await this.loadIncludedItensRepository.load(servicoId);
        return dbIncludedItens.map((item) => ({
            nome: item.nome,
            valor: item.valor_por_unidade,
            marca: item.marca,
            id: item.peca_id,
            quantidade: item.quantidade,
            total: item.valor_total
        }));
    }

    private async loadCliente(servicoId: number): Promise<{ nome: string; id: number }> {
        const model = await this.loadClienteByIdServicoRepository.loadByIdServico(servicoId);
        if (!model) return null;
        return {
            id: model.id_cliente,
            nome: model.nome
        };
    }

    private async loadMechanics(servicoId: number): Promise<MechanicModel[]> {
        const wrapper = await this.loadMechanicsByIdServicoRepository.loadByIdServico(servicoId);
        return wrapper.content.map(toMechanicModel);
    }

    private async loadBillingByOrderId(servicoId: number): Promise<BillingModel> {
        const wrapper = await this.loadBillingByOrderIdIntegration.loadByOrderId(servicoId);
        if (wrapper.content === null || wrapper.content?.length === 0) return null;
        const billing = wrapper.content[0];
        return {
            id: billing.id,
            name: billing.name,
            description: billing.description,
            amount: billing.amount,
            order: billing.order,
            payments: billing.payments,
            createdAt: billing.createdAt,
            status: billing.status,
            code: billing.code
        };
    }

    private generateCacheKey(params?: LoadServicosParams): string {
        const paramString = params ? JSON.stringify(params) : 'no-params';
        return `${SERVICO_LIST_CACHE_KEY}:${paramString}`;
    }
}
