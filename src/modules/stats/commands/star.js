import { SlashCommandBuilder, EmbedBuilder } from 'discord.js';
import db from '../../../database/db.js';
import { successEmbed, errorEmbed } from '../../../utils/embeds.js';

export default {
  name: 'star',
  description: 'Gère les rôles Star (multi-rôles, multi-membres)',
  data: new SlashCommandBuilder()
    .setName('star')
    .setDescription('Gère les rôles Star')
    .addSubcommand(s => s
      .setName('allow')
      .setDescription('Autorise un rôle à recevoir les stars')
      .addRoleOption(o => o.setName('role').setDescription('Rôle').setRequired(true)))
    .addSubcommand(s => s
      .setName('deny')
      .setDescription('Interdit un rôle de recevoir les stars')
      .addRoleOption(o => o.setName('role').setDescription('Rôle').setRequired(true)))
    .addSubcommand(s => s
      .setName('on')
      .setDescription('Ajoute un rôle Star pour un type et une période')
      .addStringOption(o => o
        .setName('type')
        .setDescription('voc ou msg')
        .setRequired(true)
        .addChoices({ name: 'voc', value: 'voc' }, { name: 'msg', value: 'msg' }))
      .addStringOption(o => o
        .setName('periode')
        .setDescription('jour ou semaine')
        .setRequired(true)
        .addChoices({ name: 'jour', value: 'jour' }, { name: 'semaine', value: 'semaine' }))
      .addRoleOption(o => o.setName('role').setDescription('Rôle à donner').setRequired(true))
      .addIntegerOption(o => o
        .setName('max')
        .setDescription('Nombre de membres à récompenser (défaut : 1)')
        .setRequired(false)))
    .addSubcommand(s => s
      .setName('off')
      .setDescription('Retire un rôle Star')
      .addStringOption(o => o
        .setName('type')
        .setDescription('voc ou msg')
        .setRequired(true)
        .addChoices({ name: 'voc', value: 'voc' }, { name: 'msg', value: 'msg' }))
      .addStringOption(o => o
        .setName('periode')
        .setDescription('jour ou semaine')
        .setRequired(true)
        .addChoices({ name: 'jour', value: 'jour' }, { name: 'semaine', value: 'semaine' }))
      .addRoleOption(o => o.setName('role').setDescription('Rôle à retirer').setRequired(true)))
    .addSubcommand(s => s
      .setName('roles')
      .setDescription('Liste les rôles Star configurés')),

  async execute(ctx, args = []) {
    const isSlash = ctx.isChatInputCommand?.();
    const sub = isSlash ? ctx.options.getSubcommand() : (args[0] || '');
    const guildId = ctx.guild.id;
    const reply = (data) => isSlash ? ctx.reply(data) : ctx.reply(data);

    if (sub === 'allow') {
      const role = isSlash ? ctx.options.getRole('role') : ctx.guild.roles.cache.get(args[1]?.replace(/\D/g, ''));
      if (!role) return reply({ embeds: [errorEmbed('Rôle introuvable.')] });
      db.prepare('INSERT OR REPLACE INTO star_allow (guild_id, role_id, allowed) VALUES (?, ?, 1)')
        .run(guildId, role.id);
      return reply({ embeds: [successEmbed(`✅ ${role.name} est maintenant autorisé à recevoir les Stars.`)] });
    }

    if (sub === 'deny') {
      const role = isSlash ? ctx.options.getRole('role') : ctx.guild.roles.cache.get(args[1]?.replace(/\D/g, ''));
      if (!role) return reply({ embeds: [errorEmbed('Rôle introuvable.')] });
      db.prepare('INSERT OR REPLACE INTO star_allow (guild_id, role_id, allowed) VALUES (?, ?, 0)')
        .run(guildId, role.id);
      return reply({ embeds: [successEmbed(`🚫 ${role.name} ne recevra plus les Stars.`)] });
    }

    if (sub === 'on') {
      const type = isSlash ? ctx.options.getString('type') : args[1];
      const period = isSlash ? ctx.options.getString('periode') : args[2];
      const role = isSlash ? ctx.options.getRole('role') : ctx.guild.roles.cache.get(args[3]?.replace(/\D/g, ''));
      const max = isSlash ? (ctx.options.getInteger('max') || 1) : (parseInt(args[4]) || 1);
      if (!role) return reply({ embeds: [errorEmbed('Rôle introuvable.')] });
      if (!['voc', 'msg'].includes(type) || !['jour', 'semaine'].includes(period)) {
        return reply({ embeds: [errorEmbed('Type ou période invalide.')] });
      }
      db.prepare(`
        INSERT OR REPLACE INTO star_settings (guild_id, type, period, role_id, max_members)
        VALUES (?, ?, ?, ?, ?)
      `).run(guildId, type, period, role.id, max);
      return reply({ embeds: [successEmbed(`⭐ Rôle ${role.name} ajouté pour ${type} / ${period} (max ${max} membre(s)).`)] });
    }

    if (sub === 'off') {
      const type = isSlash ? ctx.options.getString('type') : args[1];
      const period = isSlash ? ctx.options.getString('periode') : args[2];
      const role = isSlash ? ctx.options.getRole('role') : ctx.guild.roles.cache.get(args[3]?.replace(/\D/g, ''));
      if (!role) return reply({ embeds: [errorEmbed('Rôle introuvable.')] });
      db.prepare('DELETE FROM star_settings WHERE guild_id = ? AND type = ? AND period = ? AND role_id = ?')
        .run(guildId, type, period, role.id);
      return reply({ embeds: [successEmbed(`⭐ Rôle ${role.name} retiré pour ${type} / ${period}.`)] });
    }

    if (sub === 'roles') {
      const rows = db.prepare('SELECT * FROM star_settings WHERE guild_id = ? ORDER BY type, period').all(guildId);
      if (!rows.length) return reply({ embeds: [errorEmbed('Aucun rôle Star configuré.')] });
      const lines = rows.map(r => `• <@&${r.role_id}> — ${r.type} / ${r.period} (max ${r.max_members})`);
      const embed = new EmbedBuilder()
        .setColor('#8B5CF6')
        .setTitle('⭐ Rôles Star configurés')
        .setDescription(lines.join('\n'));
      return reply({ embeds: [embed] });
    }

    return reply({ embeds: [errorEmbed('Sous-commande inconnue.')] });
  },
};