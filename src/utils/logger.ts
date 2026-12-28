import { ENV } from '@/main/config/env';

const LEVELS = { debug: 10, info: 20, warn: 30, error: 40 } as const;
type Level = keyof typeof LEVELS;

const log = (level: Level, layer: string, message: string, extra?: unknown): void => {
    if (LEVELS[level] < (LEVELS[ENV.LOG_LEVEL as Level] ?? LEVELS.info)) return;
    const line = `${new Date().toISOString()} ${level.toUpperCase()} [${layer}] ${message}`;
    const out = level === 'error' ? console.error : console.log;
    extra === undefined ? out(line) : out(line, extra);
};

export const logger = {
    debug: (layer: string, message: string, extra?: unknown) => log('debug', layer, message, extra),
    info: (layer: string, message: string, extra?: unknown) => log('info', layer, message, extra),
    warn: (layer: string, message: string, extra?: unknown) => log('warn', layer, message, extra),
    error: (layer: string, message: string, extra?: unknown) => log('error', layer, message, extra)
};
