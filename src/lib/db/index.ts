export { getDatabase, closeDatabase } from './database';

import * as meetingsRepo from './repositories/meetings';
import * as segmentsRepo from './repositories/segments';
import * as protocolsRepo from './repositories/protocols';
import * as providersRepo from './repositories/providers';
import * as templatesRepo from './repositories/templates';

export { meetingsRepo, segmentsRepo, protocolsRepo, providersRepo, templatesRepo };
