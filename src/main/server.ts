import 'module-alias/register';
import { MongoHelper } from '@/infra/db/mongodb/helpers/mongo-helper';
import { ENV } from './config/env';
import { instrumentLayers } from './config/instrument-layers';
import { logger } from '@/utils/logger';

MongoHelper.connect(ENV.MONGO_URL)
    .then(async () => {
        logger.info('server', 'Connect on mongodb');
        await instrumentLayers();
        const app = (await import('./config/app')).default;
        app.listen(ENV.PORT, () => logger.info('server', `listen on http://127.0.0.1:${ENV.PORT}`));
    })
    .catch((err) => logger.error('server', 'startup failed', err));
