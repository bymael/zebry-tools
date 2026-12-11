import { SlashCommandBuilder, EmbedBuilder } from 'discord.js';
import db from '../../../database/db.js';
import { successEmbed } from '../../../utils/embeds.js';

const BADGES = ['staff', 'discord-certified-moderator', 'partner', 'hypesquad',
  'hypesquad-brilliance', 'hypesquad-bravery', 'hypesquad-balance',
  'bug-hunter', 'bug-hunter-level-2', 'active-developer',
  'early-verified-bot-developer', 'early-supporter'];

export default {
  name: 'rolebadge',
  description: 'Gère les rôles de badge',
  data: new SlashCommandBuilder()
    .setName('rolebadge')
    .setDescription('Gère les rôles de badge')
    .addSubcommand(s => s.setName('add').setDescription('Ajoute un rôle')
      .addStringOption(o => o.setName('badge').setDescription('Badge').setRequired(true)
        .addChoices(...BADGES.map(b => ({ name: b, value: b }))))
      .addRoleOption(o => o.setName('role').setDescription('Rôle').setRequired(true)))
    .addSubcommand(s => s.setName('del').setDescription('Supprime un rôle')
      .addStringOption(o => o.setName('badge').setDescription('Badge').setRequired(true)
        .addChoices(...BADGES.map(b => ({ name: b, value: b })))))
    .addSubcommand(s => s.setName('list').setDescription('Liste les rôles')),

  async execute(ctx, args = []) {
    const isSlash = ctx.isChatInputCommand?.();
    const sub = isSlash ? ctx.options.getSubcommand() : args[0];
    const guildId = ctx.guild.id;
    const reply = (e) => isSlash ? ctx.reply({ embeds: [e] }) : ctx.reply({ embeds: [e] });

    if (sub === 'add') {
      const badge = isSlash ? ctx.options.getString('badge') : args[1];
      const role = isSlash ? ctx.options.getRole('role') : ctx.guild.roles.cache.get(args[2]?.replace(/\D/g, ''));
      db.prepare('INSERT OR REPLACE INTO badge_roles (guild_id, role_id, badge) VALUES (?, ?, ?)').run(guildId, role.id, badge);
      return reply(successEmbed(`${role.name} → badge ${badge}.`));
    }
    if (sub === 'del') {
      const badge = isSlash ? ctx.options.getString('badge') : args[1];
      db.prepare('DELETE FROM badge_roles WHERE guild_id = ? AND badge = ?').run(guildId, badge);
      return reply(successEmbed('Rôle retiré.'));
    }
    if (sub === 'list') {
      const rows = db.prepare('SELECT * FROM badge_roles WHERE guild_id = ?').all(guildId);
      const text = rows.map(r => `• <@&${r.role_id}> → ${r.badge}`).join('\n') || 'Aucun.';
      return reply(new EmbedBuilder().setColor(0x8B5CF6).setTitle('Rôles de badge').setDescription(text));
    }
  },
};