import db, { getGuild } from '../database/db.js';

export default {
  name: 'guildMemberRemove',
  async execute(member, client) {
    const guild = member.guild;
    const settings = getGuild(guild.id);

    if (settings.safejoin_seconds > 0) {
      const joinRecord = db.prepare('SELECT joined_at FROM member_joins WHERE guild_id = ? AND user_id = ?')
        .get(guild.id, member.id);
      if (joinRecord) {
        const timeOnServer = Date.now() - joinRecord.joined_at;
        if (timeOnServer < settings.safejoin_seconds * 1000) {
          db.prepare('DELETE FROM member_joins WHERE guild_id = ? AND user_id = ?').run(guild.id, member.id);
          return;
        }
      }
    }

    if (settings.leave_channel) {
      const ch = guild.channels.cache.get(settings.leave_channel);
      if (ch) {
        const msg = (settings.leave_message || 'Au revoir {user}...')
          .replace(/{user}/g, member.user.tag)
          .replace(/{server}/g, guild.name);
        ch.send(msg).catch(() => {});
      }
    }

    const log = db.prepare('SELECT * FROM invite_log WHERE guild_id = ? AND member_id = ? AND left_at IS NULL')
      .get(guild.id, member.id);
    if (log) db.prepare('UPDATE invite_log SET left_at = ? WHERE id = ?').run(Date.now(), log.id);

    db.prepare('DELETE FROM member_joins WHERE guild_id = ? AND user_id = ?').run(guild.id, member.id);
  },
};