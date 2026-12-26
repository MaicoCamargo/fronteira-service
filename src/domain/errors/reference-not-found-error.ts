export class ReferenceNotFoundError extends Error {
    constructor(readonly field: string) {
        super(`${field.replace(/_id$/, '')} nao encontrado`);
        this.name = 'ReferenceNotFoundError';
    }
}
