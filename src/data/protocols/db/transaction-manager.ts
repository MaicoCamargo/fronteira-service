export interface TransactionManager {
    /**
     * Executa `work` em uma unica transacao: confirma se resolver, desfaz tudo se rejeitar.
     * Chamadas aninhadas participam da transacao ja aberta.
     */
    run: <T>(work: () => Promise<T>) => Promise<T>;
}
