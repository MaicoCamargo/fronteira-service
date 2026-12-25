import { AxiosHelper } from '@/infra/integration/axios-helper';

describe('AxiosHelper', () => {
    test('define timeout nas chamadas', () => {
        const helper = AxiosHelper.getInstance('http://localhost:1');
        expect((helper as any).axiosInstance.defaults.timeout).toBe(10000);
    });
});
