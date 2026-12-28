import fastGlob from 'fast-glob';
import * as path from 'node:path';
import { logger } from '@/utils/logger';

const root = path.join(__dirname, '/..', '/..');
// layer -> files whose exported classes get their methods logged (name, duration, failure; never arguments, to avoid leaking PII/secrets)
const LAYERS: Array<[string, string]> = [
    ['usecase', 'data/usecases/**/*.{ts,js}'],
    ['repository', 'infra/db/{pg,redis}/*-repository.{ts,js}'],
    ['integration', 'infra/integration/*-integration.{ts,js}']
];

const wrap = (layer: string, className: string, proto: any, method: string): void => {
    const original = proto[method];
    const label = `${className}.${method}`;
    proto[method] = function (...args: unknown[]) {
        const start = Date.now();
        const done = (): void => logger.debug(layer, `${label} ok ${Date.now() - start}ms`);
        const fail = (err: any): never => {
            logger.error(layer, `${label} failed ${Date.now() - start}ms: ${String(err?.message)}`);
            throw err;
        };
        try {
            const result = original.apply(this, args);
            if (typeof result?.then !== 'function') {
                done();
                return result;
            }
            return result.then((value: unknown) => {
                done();
                return value;
            }, fail);
        } catch (err) {
            return fail(err);
        }
    };
};

export const instrumentLayers = async (): Promise<void> => {
    for (const [layer, pattern] of LAYERS) {
        const files = fastGlob.sync(path.join(root, pattern), { ignore: ['**/*.{spec,test,d}.{ts,js}'] });
        for (const file of files) {
            for (const exported of Object.values(await import(file))) {
                if (typeof exported !== 'function' || !exported.prototype) continue;
                for (const method of Object.getOwnPropertyNames(exported.prototype)) {
                    if (method !== 'constructor' && typeof exported.prototype[method] === 'function') {
                        wrap(layer, exported.name, exported.prototype, method);
                    }
                }
            }
        }
    }
};
