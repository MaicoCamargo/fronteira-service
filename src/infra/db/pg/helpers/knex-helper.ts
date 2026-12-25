import { AsyncLocalStorage } from 'node:async_hooks';
import { knex, Knex } from 'knex';
import { ENV } from '@/main/config/env';
import { attachPaginate } from 'knex-paginate';
import { httpRequestScope } from '@/infra/http/http-request-scope';

const connection = {
    host: ENV.DB_POSTGRES.HOST,
    port: ENV.DB_POSTGRES.PORT,
    user: ENV.DB_POSTGRES.USER,
    password: ENV.DB_POSTGRES.PASSWORD,
    database: ENV.DB_POSTGRES.DATABASE
};

attachPaginate();

/** Transacao em andamento no fluxo assincrono atual; os repositorios a usam sem saber que ela existe. */
export const transactionScope = new AsyncLocalStorage<Knex.Transaction>();

const baseKnex = knex({
    client: 'pg',
    connection,
    debug: ENV.DB_POSTGRES.DEBUG,
    pool: { min: Number(ENV.DB_POSTGRES.POOL_MIN), max: Number(ENV.DB_POSTGRES.POOL_MAX) }
});

function loadSchema(clientId: string): string {
    const tenant = ENV.TENANTS.find((t) => t.CLIENT_ID === clientId);
    return tenant?.SCHEMA ?? 'public';
}

export const KnexHelper = {
    forTenant: () => {
        const store = httpRequestScope.getStore();
        return (transactionScope.getStore() ?? baseKnex).withSchema(loadSchema(store?.clientId));
    },

    transaction: async <T>(work: () => Promise<T>): Promise<T> => {
        if (transactionScope.getStore()) {
            return await work();
        }
        return await baseKnex.transaction(async (trx) => await transactionScope.run(trx, work));
    },

    destroy: async () => {
        await baseKnex.destroy();
    }
};
