import { roundCents, totalItem, valorServico } from './servico-total';

describe('servico-total', () => {
    test('3 x 0,10 vale 0,30 e nao 0.30000000000000004', () => {
        expect(totalItem({ quantidade: 3, valor: 0.1 })).toBe(0.3);
        expect(valorServico([{ quantidade: 3, valor: 0.1 }])).toBe(0.3);
    });

    test('soma os totais arredondados dos itens', () => {
        expect(
            valorServico([
                { quantidade: 3, valor: 0.1 },
                { quantidade: 2, valor: 10.55 }
            ])
        ).toBe(21.4);
    });

    test('arredonda para centavos', () => {
        expect(roundCents(1.005)).toBe(1.01);
        expect(totalItem({ quantidade: 1, valor: 2.675 })).toBe(2.68);
    });

    test('sem itens vale 0', () => {
        expect(valorServico([])).toBe(0);
    });
});
