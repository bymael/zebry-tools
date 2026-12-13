import db, { getGuild } from '../database/db.js';

export default {
  name: 'messageReactionAdd',
  async execute(reaction, user, client) {
    if (user.bot) return;
    if (reaction.emoji.name !== '⭐') return;
    const { message } = reaction.partial ? await reaction.fetch() : reaction;
    const settings = getGuild(message.guild.id);
    if (!settings.starboard_channel) return;
    if (message.channel.id === settings.starboard_channel) return;

    const count = message.reactions.cache.get('⭐')?.count ?? 0;
    if (count < settings.starboard_threshold) return;

    const existing = db.prepare('SELECT * FROM starboard_messages WHERE guild_id = ? AND original_id = ?')
      .get(message.guild.id, message.id);
    const ch = message.guild.channels.cache.get(settings.starboard_channel);
    if (!ch) return;

    if (!existing) {
      const sent = await ch.send(`⭐ **${count}** | <#${message.channel.id}>\n${message.content || '*[embed/image]*'}\n[Lien](${message.url})`).catch(() => null);
      if (sent) {
        db.prepare('INSERT INTO starboard_messages (guild_id, original_id, starboard_id, stars) VALUES (?, ?, ?, ?)')
          .run(message.guild.id, message.id, sent.id, count);
      }
    } else {
      const msg = await ch.messages.fetch(existing.starboard_id).catch(() => null);
      if (msg) {
        await msg.edit(`⭐ **${count}** | <#${message.channel.id}>\n${message.content || '*[embed/image]*'}\n[Lien](${message.url})`).catch(() => {});
        db.prepare('UPDATE starboard_messages SET stars = ? WHERE guild_id = ? AND original_id = ?')
          .run(count, message.guild.id, message.id);
      }
    }
  },
};