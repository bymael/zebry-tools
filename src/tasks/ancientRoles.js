import cron from 'node-cron';
import db from '../database/db.js';

export function startAncientRolesTask(client) {
  cron.schedule('0 * * * *', async () => { // toutes les heures
    console.log('⏳ Vérification des rôles d\'ancienneté...');

    const guilds = db.prepare('SELECT DISTINCT guild_id FROM ancient_roles').all();

    for (const { guild_id: guildId } of guilds) {
      const guild = client.guilds.cache.get(guildId);
      if (!guild) continue;

      const settings = db.prepare('SELECT role_ancient_cumul FROM guilds WHERE id = ?').get(guildId);
      const cumul = settings?.role_ancient_cumul === 1;
      const roles = db.prepare('SELECT * FROM ancient_roles WHERE guild_id = ? ORDER BY days ASC').all(guildId);
      if (!roles.length) continue;

      // Fetch tous les membres
      const members = await guild.members.fetch().catch(() => null);
      if (!members) continue;

      const now = Date.now();
      for (const member of members.values()) {
        if (member.user.bot) continue;
        const joinedAt = member.joinedTimestamp;
        if (!joinedAt) continue;
        const daysOnServer = Math.floor((now - joinedAt) / 86400000);

        // Rôles à donner (ceux dont le seuil est atteint)
        const toAdd = roles.filter(r => daysOnServer >= r.days).map(r => r.role_id);
        // Rôles à retirer (ceux qui ne sont plus valides si non-cumul)
        const toRemove = cumul ? [] : roles.filter(r => daysOnServer < r.days).map(r => r.role_id);

        if (cumul) {
          // Cumul : donner tous, ne retirer que les rôles qui ne sont pas dans les anciens
          const validSet = new Set(toAdd);
          for (const r of roles) {
            if (!validSet.has(r.role_id) && member.roles.cache.has(r.role_id)) {
              await member.roles.remove(r.role_id).catch(() => {});
            }
          }
          const missing = toAdd.filter(id => !member.roles.cache.has(id));
          if (missing.length) await member.roles.add(missing).catch(() => {});
        } else {
          // Non-cumul : garder seulement le plus haut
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