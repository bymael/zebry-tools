import { SlashCommandBuilder, EmbedBuilder } from 'discord.js';
import db from '../../../database/db.js';
import { successEmbed, errorEmbed } from '../../../utils/embeds.js';
import { isOwner } from '../../../utils/permissions.js';

const PERMS = ['admin', 'manage', 'mod', 'user'];

export default {
  name: 'setperm',
  description: 'Configure les permissions par serveur',
  data: new SlashCommandBuilder()
    .setName('setperm')
    .setDescription('Configure les permissions par serveur')
    .addSubcommand(s => s
      .setName('add')
      .setDescription('Ajoute une permission à un rôle')
      .addStringOption(o => o
        .setName('permission')
        .setDescription('Permission')
        .setRequired(true)
        .addChoices(...PERMS.map(p => ({ name: p, value: p }))))
      .addRoleOption(o => o.setName('role').setDescription('Rôle').setRequired(true)))
    .addSubcommand(s => s
      .setName('del')
      .setDescription('Retire une permission à un rôle')
      .addStringOption(o => o
        .setName('permission')
        .setDescription('Permission')
        .setRequired(true)
        .addChoices(...PERMS.map(p => ({ name: p, value: p }))))
      .addRoleOption(o => o.setName('role').setDescription('Rôle').setRequired(true)))
    .addSubcommand(s => s.setName('list').setDescription('Liste les permissions configurées')),

  async execute(ctx, args = []) {
    const isSlash = ctx.isChatInputCommand?.();
    const sub = isSlash ? ctx.options.getSubcommand() : args[0];
    const guildId = ctx.guild.id;

    if (!isOwner(ctx.user?.id || ctx.author.id)) {
      const e = errorEmbed('Seul un owner du bot peut utiliser cette commande.');
      return isSlash ? ctx.reply({ embeds: [e], ephemeral: true }) : ctx.reply({ embeds: [e] });
    }

    if (sub === 'add') {
      const perm = isSlash ? ctx.options.getString('permission') : args[1];
      const role = isSlash ? ctx.options.getRole('role') : ctx.guild.roles.cache.get(args[2]?.replace(/\D/g, ''));
      if (!role) return;
      db.prepare('INSERT OR REPLACE INTO guild_permissions (guild_id, permission, role_id) VALUES (?, ?, ?)')
        .run(guildId, perm, role.id);
      return ctx.reply({ embeds: [successEmbed(`✅ Permission **${perm}** ajoutée au rôle ${role.name}.`)] });
    }

    if (sub === 'del') {
      const perm = isSlash ? ctx.options.getString('permission') : args[1];
      const role = isSlash ? ctx.options.getRole('role') : ctx.guild.roles.cache.get(args[2]?.replace(/\D/g, ''));
      if (!role) return;
      db.prepare('DELETE FROM guild_permissions WHERE guild_id = ? AND permission = ? AND role_id = ?')
        .run(guildId, perm, role.id);
      return ctx.reply({ embeds: [successEmbed(`🗑️ Permission **${perm}** retirée du rôle ${role.name}.`)] });
    }

    if (sub === 'list') {
      const rows = db.prepare('SELECT * FROM guild_permissions WHERE guild_id = ?').all(guildId);
      if (!rows.length) return ctx.reply({ embeds: [errorEmbed('Aucune permission configurée.')] });
      const lines = rows.map(r => `• **${r.permission}** → <@&${r.role_id}>`);
      const embed = new EmbedBuilder()
        .setColor('#8B5CF6')
        .setTitle('🔐 Permissions par serveur')
        .setDescription(lines.join('\n'));
      return ctx.reply({ embeds: [embed] });
    }
  },
};