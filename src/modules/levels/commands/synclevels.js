import { SlashCommandBuilder } from 'discord.js';
import db from '../../../database/db.js';
import { successEmbed, errorEmbed } from '../../../utils/embeds.js';
import { isAdmin } from '../../../utils/permissions.js';

export default {
  name: 'synclevels',
  description: 'Synchronise les rôles de niveau avec les membres',
  data: new SlashCommandBuilder()
    .setName('synclevels')
    .setDescription('Synchronise les rôles de niveau avec les membres'),

  async execute(ctx, args = [], client) {
    const isSlash = ctx.isChatInputCommand?.();
    if (!isAdmin(ctx.member)) {
      const e = errorEmbed('Administrateur requis.');
      return isSlash ? ctx.reply({ embeds: [e], ephemeral: true }) : ctx.reply({ embeds: [e] });
    }

    const guildId = ctx.guild.id;
    const roles = db.prepare('SELECT * FROM level_roles WHERE guild_id = ? ORDER BY level ASC').all(guildId);
    if (!roles.length) {
      const e = errorEmbed('Aucun rôle de niveau configuré.');
      return isSlash ? ctx.reply({ embeds: [e] }) : ctx.reply({ embeds: [e] });
    }

    const members = await ctx.guild.members.fetch();
    let added = 0;
    let removed = 0;

    for (const member of members.values()) {
      if (member.user.bot) continue;
      const user = db.prepare('SELECT level FROM users WHERE guild_id = ? AND user_id = ?').get(guildId, member.id);
      if (!user) continue;

      const expected = roles.filter(r => user.level >= r.level).map(r => r.role_id);
      const current = roles.filter(r => member.roles.cache.has(r.role_id)).map(r => r.role_id);

      for (const roleId of expected) {
        if (!current.includes(roleId)) {
          await member.roles.add(roleId).catch(() => {});
          added++;
        }
      }

      const cumul = db.prepare('SELECT role_level_cumul FROM guilds WHERE id = ?').get(guildId)?.role_level_cumul;
      if (!cumul) {
        const highest = expected.length ? expected[expected.length - 1] : null;
        for (const roleId of current) {
          if (roleId !== highest) {
            await member.roles.remove(roleId).catch(() => {});
            removed++;
          }
        }
      }
    }

    const e = successEmbed(`Synchronisation terminée : **${added}** ajouté(s), **${removed}** retiré(s).`);
    return isSlash ? ctx.reply({ embeds: [e] }) : ctx.reply({ embeds: [e] });
  },
};