import cron from 'node-cron';
import db from '../database/db.js';

export function startBirthdayTask(client) {
  // Tous les jours à 00:05
  cron.schedule('5 0 * * *', async () => {
    console.log('🎂 Vérification des anniversaires...');
    const today = new Date();
    const dayMonth = `${String(today.getDate()).padStart(2, '0')}/${String(today.getMonth() + 1).padStart(2, '0')}`;

    const rows = db.prepare(`SELECT guild_id, user_id FROM users WHERE birthday = ?`).all(dayMonth);

    // Regrouper par serveur
    const byGuild = new Map();
    for (const row of rows) {
      if (!byGuild.has(row.guild_id)) byGuild.set(row.guild_id, []);
      byGuild.get(row.guild_id).push(row.user_id);
    }

    for (const [guildId, userIds] of byGuild) {
      const guild = client.guilds.cache.get(guildId);
      if (!guild) continue;

      // Récupérer le rôle bday
      const bdayRole = db.prepare('SELECT role_id FROM badge_roles WHERE guild_id = ? AND badge = ?')
        .get(guildId, 'birthday');
      if (!bdayRole) continue;

      // Retirer le rôle à tous ceux qui l'ont encore
      const prevBirthdays = db.prepare(`SELECT user_id FROM users WHERE guild_id = ? AND birthday != ? AND birthday IS NOT NULL`)
        .all(guildId, dayMonth);
      for (const prev of prevBirthdays) {
        const member = guild.members.cache.get(prev.user_id);
        if (member?.roles.cache.has(bdayRole.role_id)) {
          await member.roles.remove(bdayRole.role_id).catch(() => {});
        }
      }

      // Donner le rôle aux anniversaires du jour
      for (const userId of userIds) {
        const member = guild.members.cache.get(userId);
        if (member && !member.roles.cache.has(bdayRole.role_id)) {
          await member.roles.add(bdayRole.role_id).catch(() => {});
        }
      }
    }
  });

  // Vérification au démarrage (au cas où le bot était off à minuit)
  setTimeout(async () => {
    console.log('🎂 Vérification initiale des anniversaires...');
    // Même logique que ci-dessus
    const today = new Date();
    const dayMonth = `${String(today.getDate()).padStart(2, '0')}/${String(today.getMonth() + 1).padStart(2, '0')}`;
    const rows = db.prepare(`SELECT guild_id, user_id FROM users WHERE birthday = ?`).all(dayMonth);
    for (const row of rows) {
      const guild = client.guilds.cache.get(row.guild_id);
      if (!guild) continue;
      const bdayRole = db.prepare('SELECT role_id FROM badge_roles WHERE guild_id = ? AND badge = ?')
        .get(row.guild_id, 'birthday');
      if (!bdayRole) continue;
      const member = guild.members.cache.get(row.user_id);
      if (member) await member.roles.add(bdayRole.role_id).catch(() => {});
    }
  }, 10000);
}