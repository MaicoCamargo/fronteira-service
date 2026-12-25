import { TransactionManager } from '@/data/protocols/db/transaction-manager';

export const makeTransactionManager = (): TransactionManager => {
    class TransactionManagerStub implements TransactionManager {
        async run<T>(work: () => Promise<T>): Promise<T> {
            return await work();
        }
    }
    return new TransactionManagerStub();
};
