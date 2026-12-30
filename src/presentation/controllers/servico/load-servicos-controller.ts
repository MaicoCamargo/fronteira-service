import { Controller, HttpRequest, HttpResponse } from '../../protocols';
import { LoadServicos, LoadServicosParams } from '@/domain/usecases/servico/load-servicos';
import { badRequest, ok } from '../../helpers/http';
import { invalidDateParam } from '../../helpers/date-params';
import { InvalidParamError } from '../../errors';

export class LoadServicosController implements Controller {
    constructor(private readonly loadServicos: LoadServicos) {}

    async handle(httpRequest: HttpRequest): Promise<HttpResponse> {
        const invalid = invalidDateParam(httpRequest.query);
        if (invalid) {
            return badRequest(new InvalidParamError(invalid));
        }
        const { statusCobranca } = httpRequest.query ?? {};
        if (statusCobranca !== undefined && statusCobranca !== 'PENDING') {
            return badRequest(new InvalidParamError('statusCobranca'));
        }
        const params: LoadServicosParams = {
            ...httpRequest.query
        };
        const servicos = await this.loadServicos.load(params);
        return ok(servicos);
    }
}
