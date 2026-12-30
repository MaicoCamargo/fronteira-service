import { totalItem, valorServico } from './servico-total';
import { UpdateServico, UpdateServicoParams } from '@/domain/usecases/servico/update-servico';
import { IncludedItemModel, ServicoModel } from '@/domain/models/servico-model';
import { UpdateServicoModel, UpdateServicoRepository } from '../../protocols/db/servico/update-servico-repository';
import { CarroModel } from '@/domain/models/carro-model';
import { LoadClienteByIdServicoRepository } from '../../protocols/db/cliente/load-cliente-by-id-servico-repository';
import {
    UpdateIncludedItemModel,
    UpdateIncludedItemRepository
} from '../../protocols/db/servico/included-item/update-included-item-repository';
import { LoadIncludedItensRepository } from '../../protocols/db/servico/included-item/load-included-itens-repository';
import { SaveIncludedItensRepository } from '../../protocols/db/servico/included-item/save-included-itens-repository';
import { DeleteIncludedItemRepository } from '../../protocols/db/servico/included-item/delete-included-item-repository';
import { LoadNotaFiscalByIdServicoRepository } from '@/data/protocols/db/servico/nota-fiscal/load-nota-fiscal-by-id-servico-repository';
import { UpdateNotaFiscalRepository } from '@/data/protocols/db/servico/nota-fiscal/update-nota-fiscal-repository';
import { MechanicModel } from '@/domain/models/mechanic-model';
import { UpdateServiceMechanicsRepository } from '@/data/protocols/db/mechanic/update-service-mechanics-repository';
import { UpdateCarroRepository } from '@/data/protocols/db/carro/update-carro-repository';
import { CancelBillingIntegration } from '@/data/protocols/client/billing-service/cancel-billing-integration';
import { BillingModel } from '@/domain/models/billing-model';
import { SaveServicoBilling } from '@/data/protocols/servico/save-servico-billing';
import { toCarroModel, toMechanicModel } from '@/data/mappers/servico-mappers';
import { TransactionManager } from '@/data/protocols/db/transaction-manager';
import { SERVICO_LIST_CACHE_KEY } from './servico-cache-key';
import { ScanAndDeleteCacheRepository } from '@/data/protocols/cache/scan-and-delete-cache-repository';

export class DbUpdateServico implements UpdateServico {
    constructor(
        private readonly updateServicoRepository: UpdateServicoRepository,
        private readonly loadClienteByIdServicoRepository: LoadClienteByIdServicoRepository,
        private readonly updateIncludedItemRepository: UpdateIncludedItemRepository,
        private readonly loadIncludedItensRepository: LoadIncludedItensRepository,
        private readonly saveIncludedItensRepository: SaveIncludedItensRepository,
        private readonly deleteIncludedItemRepository: DeleteIncludedItemRepository,
        private readonly loadNotaFiscalByIdServicoRepository: LoadNotaFiscalByIdServicoRepository,
        private readonly updateNotaFiscalRepository: UpdateNotaFiscalRepository,
        private readonly updateServiceMechanicsRepository: UpdateServiceMechanicsRepository,
        private readonly updateCarroRepository: UpdateCarroRepository,
        private readonly cancelBillingIntegration: CancelBillingIntegration,
        private readonly saveServicoBilling: SaveServicoBilling,
        private readonly scanAndDeleteCacheRepository: ScanAndDeleteCacheRepository,
        private readonly transactionManager: TransactionManager
    ) {}

    async update(params: UpdateServicoParams): Promise<ServicoModel> {
        const servico = await this.transactionManager.run(async () => await this.persist(params));
        // fora da transacao: o cache so e invalidado depois do commit, senao uma leitura concorrente recacheia dado antigo
        await this.scanAndDeleteCacheRepository.scanAndDelete(SERVICO_LIST_CACHE_KEY);
        return servico;
    }

    private async persist(params: UpdateServicoParams): Promise<ServicoModel> {
        const model: UpdateServicoModel = {
            id_servico: params.id,
            descricao: params.descricao,
            valor: valorServico(params.itens),
            carro_id: params.carro.id,
            quilometragem: params.quilometragem
        };
        const itens = await this.updateIncludedItens(params.itens, params.id);
        const updated = await this.updateServicoRepository.update(model);
        await this.updateNotaFiscalRepository.update(model.id_servico, params.nota);
        const carro = await this.updateCarroQuilometragem(model.carro_id, model.quilometragem);
        const cliente = await this.loadCliente(updated.id_servico);
        const nota = await this.loadNotaFiscalByIdServicoRepository.load(updated.id_servico);
        const mecanicos = await this.updateMechanics(updated.id_servico, params.mechanics);
        // chamadas externas por ultimo: se falharem, a transacao desfaz as escritas acima
        const billing = await this.replaceBilling(params);
        return {
            id: updated.id_servico,
            valor: updated.valor,
            descricao: updated.descricao,
            quilometragem: updated.quilometragem,
            data: updated.data,
            carro,
            itens,
            cliente,
            nota,
            mecanicos,
            code: updated.codigo,
            billing
        };
    }

    /**
     * Cria o novo billing antes de cancelar o anterior, para nunca ficar sem cobranca ativa.
     * Se o cancelamento falhar, o novo e cancelado (compensacao) e o erro segue, desfazendo a transacao.
     */
    private async replaceBilling(params: UpdateServicoParams): Promise<BillingModel> {
        const created = await this.saveBilling(params);
        if (params.billing) {
            try {
                await this.cancelBillingIntegration.cancel(params.billing.code);
            } catch (error) {
                await this.cancelBillingIntegration.cancel(created.code).catch(() => undefined);
                throw error;
            }
        }
        return created;
    }

    private async updateCarroQuilometragem(carroId: number, quilometragem: number): Promise<CarroModel> {
        const model = await this.updateCarroRepository.update({ id_carro: carroId, quilometragem });
        return toCarroModel(model);
    }

    private async loadCliente(servicoId: number): Promise<{ nome: string; id: number }> {
        const model = await this.loadClienteByIdServicoRepository.loadByIdServico(servicoId);
        if (!model) return null;
        return {
            id: model.id_cliente,
            nome: model.nome
        };
    }

    private async updateIncludedItens(itens: IncludedItemModel[], servicoId: number): Promise<IncludedItemModel[]> {
        const currentItens = await this.loadIncludedItensRepository.load(servicoId);
        const includedItemModelList: IncludedItemModel[] = [];
        for (const item of itens) {
            const model: UpdateIncludedItemModel = {
                peca_id: item.id,
                servico_id: servicoId,
                quantidade: item.quantidade,
                valor_por_unidade: item.valor,
                valor_total: totalItem(item)
            };
            const updated = await this.updateIncludedItemRepository.update(model);
            if (!updated) {
                const saved = await this.saveIncludedItensRepository.save([model]);
                includedItemModelList.push(
                    ...saved.map((savedItem) => ({
                        valor: savedItem.valor_por_unidade,
                        total: savedItem.valor_total,
                        marca: savedItem.marca,
                        id: savedItem.peca_id,
                        nome: savedItem.nome,
                        quantidade: savedItem.quantidade
                    }))
                );
            } else {
                includedItemModelList.push(item);
            }
        }
        for (const item of currentItens) {
            if (!itens.find((find) => find.id === item.peca_id)) {
                await this.deleteIncludedItemRepository.delete(item.peca_id, servicoId);
            }
        }

        return includedItemModelList;
    }

    private async updateMechanics(servicoId: number, mechanics: number[]): Promise<MechanicModel[]> {
        const dbMechanicModels = await this.updateServiceMechanicsRepository.update(servicoId, mechanics);
        return dbMechanicModels.map(toMechanicModel);
    }

    private async saveBilling(order: UpdateServicoParams): Promise<BillingModel> {
        return await this.saveServicoBilling.save({
            servicoId: order.id,
            clienteId: order.cliente.id,
            carroId: order.carro.id,
            valor: valorServico(order.itens)
        });
    }
}
