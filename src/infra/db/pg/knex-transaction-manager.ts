import { TransactionManager } from '@/data/protocols/db/transaction-manager';
import { KnexHelper } from '@/infra/db/pg/helpers/knex-helper';

export class KnexTransactionManager implements TransactionManager {
    async run<T>(work: () => Promise<T>): Promise<T> {
        return await KnexHelper.transaction(work);
    }
}
