import { startBirthdayTask } from './birthdays.js';
import { startAncientRolesTask } from './ancientRoles.js';
import { startBoostRolesTask } from './boostRoles.js';
import { startBadgeRolesTask } from './badgeRoles.js';
import { startStarRolesTask } from './starRoles.js';
import { startCountersTask } from './counters.js';
import { startCleanupTask } from './cleanup.js';
import { startLevelsSyncTask } from './levelsSync.js';
import { logger } from '../logger.js';

export function startAllTasks(client) {
  logger.info('⏰ Démarrage des tâches cron...');
  startBirthdayTask(client);
  startAncientRolesTask(client);
  startBoostRolesTask(client);
  startBadgeRolesTask(client);
  startStarRolesTask(client);
  startCountersTask(client);
  startCleanupTask(client);
  startLevelsSyncTask(client);
  logger.success('✅ Tâches cron démarrées.');
}