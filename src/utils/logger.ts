import pino from 'pino';
import { ENV } from '@/main/config/env';

const base = pino({ level: ENV.LOG_LEVEL });

type Level = 'debug' | 'info' | 'warn' | 'error';
const log = (level: Level, layer: string, message: string, extra?: unknown): void => {
    base[level]({ layer, extra }, message);
};

export const logger = {
    debug: (layer: string, message: string, extra?: unknown) => log('debug', layer, message, extra),
    info: (layer: string, message: string, extra?: unknown) => log('info', layer, message, extra),
    warn: (layer: string, message: string, extra?: unknown) => log('warn', layer, message, extra),
    error: (layer: string, message: string, extra?: unknown) => log('error', layer, message, extra)
};
