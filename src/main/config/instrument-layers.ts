import fastGlob from 'fast-glob';
import * as path from 'node:path';
import { AsyncLocalStorage } from 'node:async_hooks';
import { logger } from '@/utils/logger';

const root = path.join(__dirname, '/..', '/..');
// layer -> files whose exported classes get their methods logged (name, duration, failure; never arguments, to avoid leaking PII/secrets)
// info = shown by default; nested calls (helpers, usecases calling usecases) always go to debug
const LAYERS: Array<[string, string, 'info' | 'debug']> = [
    ['usecase', 'data/usecases/**/*.{ts,js}', 'info'],
    ['repository', 'infra/db/{pg,redis}/*-repository.{ts,js}', 'debug'],
    ['integration', 'infra/integration/*-integration.{ts,js}', 'info']
];
const active = new AsyncLocalStorage<Set<string>>();

const wrap = (layer: string, level: 'info' | 'debug', className: string, proto: any, method: string): void => {
    const original = proto[method];
    const label = `${className}.${method}`;
    proto[method] = function (...args: unknown[]) {
        const start = Date.now();
        const nested = active.getStore()?.has(layer) ?? false;
        const done = (): void => logger[nested ? 'debug' : level](layer, `${label} ok ${Date.now() - start}ms`);
        const fail = (err: any): never => {
            logger.error(layer, `${label} failed ${Date.now() - start}ms: ${String(err?.message)}`);
            throw err;
        };
        try {
            const result = nested
                ? original.apply(this, args)
                : active.run(new Set([...(active.getStore() ?? []), layer]), () => original.apply(this, args));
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
    for (const [layer, pattern, level] of LAYERS) {
        const files = fastGlob.sync(path.join(root, pattern), { ignore: ['**/*.{spec,test,d}.{ts,js}'] });
        for (const file of files) {
            for (const exported of Object.values(await import(file))) {
                if (typeof exported !== 'function' || !exported.prototype) continue;
                for (const method of Object.getOwnPropertyNames(exported.prototype)) {
                    if (method !== 'constructor' && typeof exported.prototype[method] === 'function') {
                        wrap(layer, level, exported.name, exported.prototype, method);
                    }
                }
            }
        }
    }
};
