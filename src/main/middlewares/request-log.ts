import { Request, Response, NextFunction } from 'express';
import { logger } from '@/utils/logger';

// Logs only method/path/status/time: query and body can carry PII (cpf, passwords).
export const requestLog = (req: Request, res: Response, next: NextFunction): void => {
    const start = Date.now();
    logger.info('http', `--> ${req.method} ${req.path}`);
    res.on('finish', () => {
        logger.info('http', `<-- ${req.method} ${req.path} ${res.statusCode} ${Date.now() - start}ms`);
    });
    next();
};
