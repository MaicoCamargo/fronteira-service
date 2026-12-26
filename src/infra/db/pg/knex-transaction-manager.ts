import { TransactionManager } from '@/data/protocols/db/transaction-manager';
import { KnexHelper } from '@/infra/db/pg/helpers/knex-helper';
import { ReferenceNotFoundError } from '@/domain/errors/reference-not-found-error';

const PG_FOREIGN_KEY_VIOLATION = '23503';
const MISSING_REFERENCE = /Key \((.+?)\)=\((.+?)\) is not present/;

// so traduz FK de insert/update (referencia inexistente); delete com dependentes segue como erro tecnico
const translate = (error: unknown): unknown => {
    const { code, detail } = (error ?? {}) as { code?: string; detail?: string };
    const match = code === PG_FOREIGN_KEY_VIOLATION ? MISSING_REFERENCE.exec(detail ?? '') : null;
    return match ? new ReferenceNotFoundError(match[1], match[2]) : error;
};

export class KnexTransactionManager implements TransactionManager {
    async run<T>(work: () => Promise<T>): Promise<T> {
        try {
            return await KnexHelper.transaction(work);
        } catch (error) {
            throw translate(error);
        }
    }
}
