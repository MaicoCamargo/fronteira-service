import pino from 'pino';
import { ENV } from '@/main/config/env';

// a linha impressa e so a mensagem, sem o JSON do pino
const base = pino(
    { level: ENV.LOG_LEVEL },
    { write: (line: string) => process.stdout.write(`${(JSON.parse(line) as { msg: string }).msg}\n`) }
);

type Level = 'debug' | 'info' | 'warn' | 'error';
const log = (level: Level, message: string, error?: unknown): void => {
    base[level](error instanceof Error ? `${message}: ${error.message}` : message);
};

export const logger = {
    debug: (layer: string, message: string) => log('debug', message),
    info: (layer: string, message: string) => log('info', message),
    warn: (layer: string, message: string) => log('warn', message),
    error: (layer: string, message: string, error?: unknown) => log('error', message, error)
};
