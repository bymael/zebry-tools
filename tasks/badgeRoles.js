import cron from 'node-cron';
import db from '../database/db.js';
import { hasBadge } from '../utils/flags.js';

export function startBadgeRolesTask(client) {
  cron.schedule('0 */6 * * *', async () => {
    console.log('🏅 Vérification des rôles de badge...');

    const guilds = db.prepare('SELECT DISTINCT guild_id FROM badge_roles').all();

    for (const { guild_id: guildId } of guilds) {
      const guild = client.guilds.cache.get(guildId);
      if (!guild) continue;

      const roles = db.prepare('SELECT * FROM badge_roles WHERE guild_id = ?').all(guildId);
      if (!roles.length) continue;

      const members = await guild.members.fetch().catch(() => null);
      if (!members) continue;

      for (const member of members.values()) {
        if (member.user.bot) continue;
        for (const r of roles) {
          if (r.badge === 'birthday') continue; // géré par birthdays.js
          const userHasBadge = hasBadge(member.user, r.badge);
          const memberHasRole = member.roles.cache.has(r.role_id);

          if (userHasBadge && !memberHasRole) {
            await member.roles.add(r.role_id).catch(() => {});
          } else if (!userHasBadge && memberHasRole) {
            await member.roles.remove(r.role_id).catch(() => {});
          }
        }
      }
    }
  });
}