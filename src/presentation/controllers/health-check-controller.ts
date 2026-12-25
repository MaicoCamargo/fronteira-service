import { Controller, HttpResponse } from '@/presentation/protocols';
import { ok } from '@/presentation/helpers/http';

export class HealthCheckController implements Controller {
    async handle(): Promise<HttpResponse> {
        return ok({ status: 'UP' });
    }
}
