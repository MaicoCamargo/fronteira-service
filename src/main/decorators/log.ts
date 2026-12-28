import { Controller, HttpRequest, HttpResponse } from '@/presentation/protocols';
import { logger } from '@/utils/logger';
import { LogErrorRepository } from '@/data/protocols/db/log/log-error-repository';

export class LogControllerDecorator implements Controller {
    private readonly controller: Controller;
    private readonly logErrorRepository: LogErrorRepository;

    constructor(controller: Controller, logErrorRepository: LogErrorRepository) {
        this.controller = controller;
        this.logErrorRepository = logErrorRepository;
    }

    async handle(httpRequest: HttpRequest): Promise<HttpResponse> {
        const name = this.controller.constructor.name;
        const start = Date.now();
        const httpResponse = await this.controller.handle(httpRequest);
        const msg = `${name} -> ${httpResponse.statusCode} ${Date.now() - start}ms`;
        if (httpResponse.statusCode >= 500) logger.error('controller', `${msg}: ${String(httpResponse.body?.message)}`);
        else if (httpResponse.statusCode >= 400) {
            logger.warn('controller', `${msg}: ${String(httpResponse.body?.message)}`);
        } else logger.info('controller', msg);
        if (httpResponse.statusCode >= 300) {
            await this.logErrorRepository.logError(httpResponse.body.stack);
        }
        return httpResponse;
    }
}
