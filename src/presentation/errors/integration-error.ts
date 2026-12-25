import { HttpStatusCode } from 'axios';

export class IntegrationError extends Error {
    statusCode: number;
    message: any;
    constructor(statusCode: number, stack: string, response: any, code?: string) {
        super('Integration Error');
        this.name = 'Integration Error';
        this.stack = stack;
        const mapped = this.mapper(statusCode, response, code);
        this.statusCode = mapped.status;
        this.message = mapped.message;
    }

    private mapper(statusCode: number, response: any, code?: string): { status: number; message: any } {
        if (code === 'ECONNABORTED' || code === 'ETIMEDOUT') {
            return { message: 'Tempo de resposta do serviço excedido', status: HttpStatusCode.GatewayTimeout };
        }
        if (HttpStatusCode.Unauthorized === statusCode) {
            return { message: 'Credenciais Inválidas', status: HttpStatusCode.Unauthorized };
        }
        if (HttpStatusCode.Forbidden === statusCode) {
            return { message: 'Acesso Negado', status: HttpStatusCode.Forbidden };
        }
        if (HttpStatusCode.BadRequest === statusCode) {
            return { message: response.content, status: HttpStatusCode.BadRequest };
        }
        if (HttpStatusCode.InternalServerError === statusCode) {
            return { message: 'Bad Gateway', status: HttpStatusCode.BadGateway };
        }
        if (HttpStatusCode.NotFound === statusCode) {
            return { message: 'Recurso não encontrado', status: HttpStatusCode.NotFound };
        }
        // 4xx/5xx sem mapeamento (ex.: 422) ou falha de rede: nunca repassar 401/403 de outro servico
        return { message: 'Bad Gateway', status: HttpStatusCode.BadGateway };
    }
}
