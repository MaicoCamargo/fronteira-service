import { IntegrationError } from '@/presentation/errors/integration-error';

describe('IntegrationError', () => {
    test('timeout vira 504', () => {
        const error = new IntegrationError(undefined, 'stack', undefined, 'ECONNABORTED');
        expect(error.statusCode).toBe(504);
    });

    test('falha de rede sem resposta vira 502', () => {
        const error = new IntegrationError(undefined, 'stack', undefined, 'ECONNREFUSED');
        expect(error.statusCode).toBe(502);
    });

    test('status sem mapeamento (ex.: 422 do billing) vira 502 em vez de lancar TypeError', () => {
        const error = new IntegrationError(422, 'stack', { content: { message: 'x' } });
        expect(error.statusCode).toBe(502);
    });

    test('mantem os mapeamentos existentes', () => {
        expect(new IntegrationError(404, 's', {}).statusCode).toBe(404);
        expect(new IntegrationError(500, 's', {}).statusCode).toBe(502);
    });
});
