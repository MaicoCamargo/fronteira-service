import { Controller, HttpRequest, HttpResponse } from '../../protocols';
import { AddServico } from '../../../domain/usecases/servico/add-servico';
import { badRequest, ok, serverError, unprocessableEntity } from '../../helpers/http';
import { ReferenceNotFoundError } from '@/domain/errors/reference-not-found-error';
import { MissingParamError } from '../../errors';

export class SaveServicoController implements Controller {
    constructor(private readonly addServico: AddServico) {}

    async handle(httpRequest: HttpRequest): Promise<HttpResponse> {
        try {
            if (!httpRequest.body?.itens?.length) return badRequest(new MissingParamError('itens'));
            const servico = await this.addServico.add(httpRequest.body);
            return ok(servico);
        } catch (err) {
            if (err instanceof ReferenceNotFoundError) return unprocessableEntity(err);
            return serverError(err);
        }
    }
}
