import { AttachmentBuilder } from 'discord.js';
import db, { getGuild } from '../database/db.js';
import { generateWelcomeImage } from '../utils/welcomeImage.js';
import { logger } from '../logger.js';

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
    const settings = getGuild(guild.id);

    db.prepare(`INSERT OR REPLACE INTO member_joins (guild_id, user_id, joined_at) VALUES (?, ?, ?)`)
      .run(guild.id, member.id, Date.now());

    const cached = inviteCache.get(guild.id) || new Map();
    const invites = await guild.invites.fetch().catch(() => null);
    let usedInvite = null;

    if (invites) {
      for (const [code, inv] of invites) {
        if (inv.uses > (cached.get(code) ?? 0)) {
          usedInvite = inv;
          break;
        }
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

    if (!settings.join_channel) return;
    const channel = guild.channels.cache.get(settings.join_channel);
    if (!channel) return;

    const message = (settings.join_message || 'Bienvenue {user} !')
      .replace(/{user}/g, `<@${member.id}>`)
      .replace(/{server}/g, guild.name)
      .replace(/{count}/g, guild.memberCount);

    if (settings.join_image_enabled) {
      try {
        const footerUser = settings.join_footer_user
          ? await client.users.fetch(settings.join_footer_user).catch(() => null)
          : null;

        const buffer = await generateWelcomeImage({
          username: member.user.username,
          avatarURL: member.user.displayAvatarURL({ extension: 'png', size: 256 }),
          footerUser: footerUser?.username,
          footerAvatarURL: footerUser?.displayAvatarURL({ extension: 'png', size: 64 }),
          backgroundURL: settings.join_background,
        });

        const attachment = new AttachmentBuilder(buffer, { name: 'welcome.png' });
        await channel.send({ content: message, files: [attachment] });
        return;
      } catch (err) {
        logger.error('Erreur génération image de bienvenue', err);
      }
    }
    await channel.send(message).catch(() => {});
  },
};