import { invalidDateParam } from '@/presentation/helpers/date-params';

describe('invalidDateParam', () => {
    test('aceita YYYY-MM-DD e params ausentes', () => {
        expect(invalidDateParam({ startDate: '2026-12-01', endDate: '2026-12-31' })).toBeUndefined();
        expect(invalidDateParam({})).toBeUndefined();
        expect(invalidDateParam(undefined)).toBeUndefined();
    });

    test.each([
        ['Tue Dec 01 2026 00:00:00 GMT-0300 (Brasilia Standard Time)'],
        ['2026-12-01T10:00:00Z'],
        ['01/12/2026'],
        ['2026-02-30'],
        ['abc']
    ])('rejeita %s e informa o campo', (value) => {
        expect(invalidDateParam({ startDate: '2026-12-01', endDate: value })).toBe('endDate');
        expect(invalidDateParam({ startDate: value })).toBe('startDate');
    });
});
