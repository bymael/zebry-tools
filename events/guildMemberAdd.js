import db, { getGuild } from '../database/db.js';

const inviteCache = new Map();

export async function initInviteCache(guild) {
  const invites = await guild.invites.fetch().catch(() => null);
  if (!invites) return;
  const map = new Map();
  invites.forEach(inv => map.set(inv.code, inv.uses));
  inviteCache.set(guild.id, map);
}

export default {
  name: 'guildMemberAdd',
  async execute(member, client) {
    const guild = member.guild;
    const cached = inviteCache.get(guild.id) || new Map();
    const invites = await guild.invites.fetch().catch(() => null);
    let usedInvite = null;

    if (invites) {
      for (const [code, inv] of invites) {
        if (inv.uses > (cached.get(code) ?? 0)) { usedInvite = inv; break; }
      }
      const newCache = new Map();
      invites.forEach(inv => newCache.set(inv.code, inv.uses));
      inviteCache.set(guild.id, newCache);
    }

    if (usedInvite?.inviter) {
      const inviterId = usedInvite.inviter.id;
      db.prepare(`INSERT INTO invites (guild_id, user_id, normal) VALUES (?, ?, 1)
        ON CONFLICT(guild_id, user_id) DO UPDATE SET normal = normal + 1`).run(guild.id, inviterId);
      db.prepare(`INSERT INTO invite_log (guild_id, member_id, inviter_id, code, joined_at)
        VALUES (?, ?, ?, ?, ?)`).run(guild.id, member.id, inviterId, usedInvite.code, Date.now());
    }

    const settings = getGuild(guild.id);
    if (settings.join_channel) {
      const ch = guild.channels.cache.get(settings.join_channel);
      if (ch) {
        const msg = (settings.join_message || 'Bienvenue {user} !')
          .replace(/{user}/g, `<@${member.id}>`)
          .replace(/{server}/g, guild.name)
          .replace(/{count}/g, guild.memberCount);
        ch.send(msg).catch(() => {});
      }
    }
  },
};