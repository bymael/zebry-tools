import db, { getGuild, getUser, xpForLevel } from '../database/db.js';
import { config } from '../config.js';

const sessions = new Map();

export default {
  name: 'voiceStateUpdate',
  async execute(oldState, newState, client) {
    const key = `${newState.guild.id}-${newState.id}`;
    if (!oldState.channelId && newState.channelId) {
      sessions.set(key, Date.now());
    } else if (oldState.channelId && !newState.channelId) {
      const start = sessions.get(key);
      sessions.delete(key);
      if (!start) return;
      const seconds = Math.floor((Date.now() - start) / 1000);
      if (seconds < 60) return;

      const guildId = newState.guild.id;
      const userId = newState.id;
      const settings = getGuild(guildId);
      const user = getUser(guildId, userId);
      const minutes = Math.floor(seconds / 60);
      const gained = minutes * config.xp.voicePerMinute;

      let newXp = user.xp + gained;
      let newLevel = user.level;
      let needed = xpForLevel(newLevel);
      while (newXp >= needed) { newXp -= needed; newLevel++; needed = xpForLevel(newLevel); }

      db.prepare(`UPDATE users SET xp = ?, level = ?, voice_seconds = voice_seconds + ?
        WHERE guild_id = ? AND user_id = ?`)
        .run(newXp, newLevel, seconds, guildId, userId);

      if (newLevel > user.level && settings.lvlmessage_enabled && settings.lvlmessage_channel) {
        const ch = newState.guild.channels.cache.get(settings.lvlmessage_channel);
        if (ch) {
          const msg = (settings.lvlmessage_message || '🎉 {user} passe au niveau **{level}** !')
            .replace('{user}', `<@${userId}>`).replace('{level}', newLevel);
          ch.send(msg).catch(() => {});
        }
      }
    }
  },
};