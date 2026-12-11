import db, { getGuild, getUser, xpForLevel } from '../database/db.js';
import { config } from '../config.js';

const cooldowns = new Map();

export default {
  name: 'messageCreate',
  async execute(message, client) {
    if (message.author.bot || !message.guild) return;
    const guildId = message.guild.id;
    const userId = message.author.id;
    const settings = getGuild(guildId);

    if (message.content.startsWith(settings.prefix || client.prefix)) {
      const args = message.content.slice(settings.prefix.length).trim().split(/\s+/);
      const name = args.shift().toLowerCase();
      const cmd = client.commands.get(name);
      if (cmd) {
        try { await cmd.execute(message, args, client); } catch (e) { console.error(e); }
      }
      return;
    }

    const key = `${guildId}-${userId}`;
    const last = cooldowns.get(key) || 0;
    if (Date.now() - last < settings.level_cooldown * 1000) return;
    cooldowns.set(key, Date.now());

    const user = getUser(guildId, userId);
    const gained = Math.floor(Math.random() * (config.xp.msgMax - config.xp.msgMin + 1)) + config.xp.msgMin;
    let newXp = user.xp + gained;
    let newLevel = user.level;
    let needed = xpForLevel(newLevel);

    while (newXp >= needed) {
      newXp -= needed;
      newLevel++;
      needed = xpForLevel(newLevel);
    }

    db.prepare(`UPDATE users SET xp = ?, level = ?, messages = messages + 1, last_message_at = ?
      WHERE guild_id = ? AND user_id = ?`)
      .run(newXp, newLevel, Date.now(), guildId, userId);

    if (newLevel > user.level && settings.lvlmessage_enabled && settings.lvlmessage_channel) {
      const ch = message.guild.channels.cache.get(settings.lvlmessage_channel);
      if (ch) {
        const msg = (settings.lvlmessage_message || '🎉 {user} passe au niveau **{level}** !')
          .replace('{user}', `<@${userId}>`)
          .replace('{level}', newLevel);
        ch.send(msg).catch(() => {});
      }
    }
  },
};