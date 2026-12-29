import { logger } from '@/utils/logger';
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
        private readonly setCacheRepository: SetCacheRepository
    ) {}

    async load(params?: LoadServicosParams): Promise<Wrapper<ServicoModel[]>> {
        const filters: Filter<LoadServicosDbFilter> = {};
        if (params) {
            const { page, size, ...paramsWithoutPageFilter } = params;
            filters.params = paramsWithoutPageFilter;
            if (page && size) {
                filters.pageFilter = { page, size };
            }
        }
        const cacheKey = this.generateCacheKey(params);
        const cached = await this.getCacheRepository.get<Wrapper<ServicoModel[]>>(cacheKey);
        if (cached) {
            logger.info('usecase', `listar servicos: ${cached.content.length} carregados do cache`);
            return cached;
        }

        logger.info('usecase', 'listar servicos: cache vazio, buscando no banco');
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
        await this.setCacheRepository.set(cacheKey, {
            content: await Promise.all(servicos),
            pagination: loaded.pagination
        });
        return { content: await Promise.all(servicos), pagination: loaded.pagination };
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
