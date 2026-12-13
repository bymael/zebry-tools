import cron from 'node-cron';
import db from '../database/db.js';

export function startBoostRolesTask(client) {
  cron.schedule('*/30 * * * *', async () => {
    console.log('🚀 Vérification des rôles de boost...');

    const guilds = db.prepare('SELECT DISTINCT guild_id FROM boost_roles').all();

    for (const { guild_id: guildId } of guilds) {
      const guild = client.guilds.cache.get(guildId);
      if (!guild) continue;

      const settings = db.prepare('SELECT role_boost_cumul FROM guilds WHERE id = ?').get(guildId);
      const cumul = settings?.role_boost_cumul === 1;
      const roles = db.prepare('SELECT * FROM boost_roles WHERE guild_id = ? ORDER BY minutes ASC').all(guildId);
      if (!roles.length) continue;

      const boosters = guild.members.cache.filter(m => m.premiumSinceTimestamp);
      const now = Date.now();

      for (const member of boosters.values()) {
        const minutesBoosting = Math.floor((now - member.premiumSinceTimestamp) / 60000);
        const toAdd = roles.filter(r => minutesBoosting >= r.minutes).map(r => r.role_id);

        if (cumul) {
          const missing = toAdd.filter(id => !member.roles.cache.has(id));
          if (missing.length) await member.roles.add(missing).catch(() => {});
        } else {
          const highest = toAdd.length ? toAdd[toAdd.length - 1] : null;
          for (const r of roles) {
            if (r.role_id !== highest && member.roles.cache.has(r.role_id)) {
              await member.roles.remove(r.role_id).catch(() => {});
            }
          }
          if (highest && !member.roles.cache.has(highest)) {
            await member.roles.add(highest).catch(() => {});
          }
        }
      }
    }
  });
}