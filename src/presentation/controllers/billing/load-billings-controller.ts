import { Controller, HttpRequest, HttpResponse } from '@/presentation/protocols';
import { badRequest, ok, serverError } from '@/presentation/helpers/http';
import { invalidDateParam } from '@/presentation/helpers/date-params';
import { InvalidParamError } from '@/presentation/errors';
import { LoadBillings } from '@/domain/usecases/billing/load-billings';

export class LoadBillingsController implements Controller {
    constructor(private readonly loadBillings: LoadBillings) {}

    async handle(httpRequest: HttpRequest): Promise<HttpResponse> {
        const invalid = invalidDateParam(httpRequest.query);
        if (invalid) {
            return badRequest(new InvalidParamError(invalid));
        }
        try {
            const billings = await this.loadBillings.load(httpRequest.query);
            return ok(billings);
        } catch (err) {
            return serverError(err);
        }
    }
}
