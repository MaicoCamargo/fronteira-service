export class ReferenceNotFoundError extends Error {
    constructor(readonly field: string, readonly value: string) {
        super(`${field} ${value} nao encontrado`);
        this.name = 'ReferenceNotFoundError';
    }
}
