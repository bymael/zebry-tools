import cron from 'node-cron';
import db from '../database/db.js';
import { logger } from '../logger.js';

export function startLevelsSyncTask(client) {
  cron.schedule('0 4 * * *', async () => {
    logger.info('🔄 Synchronisation automatique des rôles de niveau...');

    const guilds = db.prepare('SELECT DISTINCT guild_id FROM level_roles').all();
    for (const { guild_id: guildId } of guilds) {
      const guild = client.guilds.cache.get(guildId);
      if (!guild) continue;

      const roles = db.prepare('SELECT * FROM level_roles WHERE guild_id = ? ORDER BY level ASC').all(guildId);
      const members = await guild.members.fetch().catch(() => null);
      if (!members) continue;

      for (const member of members.values()) {
        if (member.user.bot) continue;
        const user = db.prepare('SELECT level FROM users WHERE guild_id = ? AND user_id = ?').get(guildId, member.id);
        if (!user) continue;

        const expected = roles.filter(r => user.level >= r.level).map(r => r.role_id);
        const current = roles.filter(r => member.roles.cache.has(r.role_id)).map(r => r.role_id);

        for (const roleId of expected) {
          if (!current.includes(roleId)) await member.roles.add(roleId).catch(() => {});
        }

        const cumul = db.prepare('SELECT role_level_cumul FROM guilds WHERE id = ?').get(guildId)?.role_level_cumul;
        if (!cumul) {
          const highest = expected.length ? expected[expected.length - 1] : null;
          for (const roleId of current) {
            if (roleId !== highest) await member.roles.remove(roleId).catch(() => {});
          }
        }
      }
    }

    logger.success('✅ Synchronisation des niveaux terminée.');
  });

  logger.info('⏰ Tâche levelsSync démarrée (quotidien à 4h).');
}