import { IncludedItemModel } from '@/domain/models/servico-model';

// toPrecision(15) tira o ruido de ponto flutuante antes de arredondar (1.005 * 100 = 100.49999999999999)
export const roundCents = (value: number): number => Math.round(Number((value * 100).toPrecision(15))) / 100;

type ItemValor = Pick<IncludedItemModel, 'quantidade' | 'valor'>;

export const totalItem = (item: ItemValor): number => roundCents(item.quantidade * item.valor);

// o valor do servico e sempre a soma dos itens; o valor enviado pelo cliente e ignorado
export const valorServico = (itens: ItemValor[]): number =>
    roundCents(itens.reduce((sum, item) => sum + totalItem(item), 0));
