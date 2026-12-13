import cron from 'node-cron';
import db from '../database/db.js';
import { logger } from '../logger.js';

export function startStarRolesTask(client) {
  cron.schedule('10 0 * * *', async () => {
    await processStarRoles(client, 'jour');
  });
  cron.schedule('15 0 * * 1', async () => {
    await processStarRoles(client, 'semaine');
  });
  logger.info('⏰ Tâche starRoles démarrée (jour + semaine).');
}

async function processStarRoles(client, period) {
  logger.info(`⭐ Calcul des rôles Star (${period})...`);

  const configs = db.prepare(`SELECT DISTINCT guild_id FROM star_settings WHERE period = ?`).all(period);
  const since = period === 'jour'
    ? Date.now() - 24 * 60 * 60 * 1000
    : Date.now() - 7 * 24 * 60 * 60 * 1000;

  for (const { guild_id: guildId } of configs) {
    const guild = client.guilds.cache.get(guildId);
    if (!guild) continue;

    const rules = db.prepare(`SELECT * FROM star_settings WHERE guild_id = ? AND period = ?`).all(guildId, period);
    const allowList = db.prepare('SELECT role_id, allowed FROM star_allow WHERE guild_id = ?').all(guildId);
    const allowedRoleIds = allowList.filter(a => a.allowed === 1).map(a => a.role_id);
    const deniedRoleIds = allowList.filter(a => a.allowed === 0).map(a => a.role_id);

    const topByType = {
      msg: db.prepare(`SELECT user_id, messages AS value FROM users WHERE guild_id = ? AND last_message_at > ? ORDER BY messages DESC LIMIT 100`).all(guildId, since),
      voc: db.prepare(`SELECT user_id, voice_seconds AS value FROM users WHERE guild_id = ? AND voice_seconds > 0 ORDER BY voice_seconds DESC LIMIT 100`).all(guildId),
    };

    for (const rule of rules) {
      const top = topByType[rule.type];
      if (!top.length) continue;

      const eligible = [];
      for (const entry of top) {
        const member = guild.members.cache.get(entry.user_id);
        if (!member || member.user.bot) continue;
        if (deniedRoleIds.some(id => member.roles.cache.has(id))) continue;
        if (allowedRoleIds.length && !allowedRoleIds.some(id => member.roles.cache.has(id))) continue;
        eligible.push({ member, value: entry.value });
      }

      const winners = eligible.slice(0, rule.max_members);

      for (const member of guild.members.cache.values()) {
        if (member.roles.cache.has(rule.role_id) && !winners.some(w => w.member.id === member.id)) {
          await member.roles.remove(rule.role_id).catch(() => {});
        }
      }
      for (const winner of winners) {
        if (!winner.member.roles.cache.has(rule.role_id)) {
          await winner.member.roles.add(rule.role_id).catch(() => {});
        }
      }

      logger.debug(`  ✅ ${rule.type}/${rule.period} → ${winners.length} gagnant(s)`);
    }
  }
}