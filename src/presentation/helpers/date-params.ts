import moment from 'moment';

const DATE_PARAMS = ['startDate', 'endDate'];

/** Contrato dos filtros de data: apenas YYYY-MM-DD (ISO 8601). Devolve o nome do 1o param invalido. */
export const invalidDateParam = (query?: Record<string, unknown>): string | undefined =>
    DATE_PARAMS.find((name) => {
        const value = query?.[name];
        return value !== undefined && !(typeof value === 'string' && moment(value, 'YYYY-MM-DD', true).isValid());
    });
