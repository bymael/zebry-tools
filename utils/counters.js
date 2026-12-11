import db from '../database/db.js';

/**
 * Met à jour tous les compteurs de salons enregistrés en base.
 * Appelée toutes les 10 minutes par la tâche cron.
 */
export async function updateCounters(client) {
  const rows = db.prepare('SELECT * FROM counters').all();
  if (!rows.length) return;

  for (const row of rows) {
    const guild = client.guilds.cache.get(row.guild_id);
    if (!guild) continue;

    const channel = guild.channels.cache.get(row.channel_id);
    if (!channel) {
      // Le salon a été supprimé → on nettoie la DB
      db.prepare('DELETE FROM counters WHERE guild_id = ? AND channel_id = ?')
        .run(row.guild_id, row.channel_id);
      continue;
    }

    let value = 0;
    switch (row.type) {
      case 'members':
        value = guild.memberCount;
        break;
      case 'bots':
        value = guild.members.cache.filter(m => m.user.bot).size;
        break;
      case 'humans':
        value = guild.members.cache.filter(m => !m.user.bot).size;
        break;
      case 'channels':
        value = guild.channels.cache.size;
        break;
      case 'roles':
        value = guild.roles.cache.size;
        break;
      case 'boosts':
        value = guild.premiumSubscriptionCount || 0;
        break;
      case 'online':
        value = guild.members.cache.filter(
          m => m.presence?.status && m.presence.status !== 'offline'
        ).size;
        break;
      case 'voice':
        value = guild.channels.cache
          .filter(c => c.type === 2) // GuildVoice
          .reduce((acc, c) => acc + c.members.size, 0);
        break;
      default:
        continue;
    }

    const newName = `${row.base_name}: ${value}`;
    if (channel.name !== newName) {
      await channel.setName(newName).catch(() => {});
    }
  }
}