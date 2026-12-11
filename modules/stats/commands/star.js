import { SlashCommandBuilder, EmbedBuilder } from 'discord.js';
import db from '../../../database/db.js';
import { successEmbed } from '../../../utils/embeds.js';

export default {
  name: 'star',
  description: 'Gère les rôles star',
  data: new SlashCommandBuilder()
    .setName('star')
    .setDescription('Gère les rôles star')
    .addSubcommand(s => s.setName('on').setDescription('Définit un rôle star')
      .addStringOption(o => o.setName('type').setDescription('voc/msg').setRequired(true)
        .addChoices({ name: 'voc', value: 'voc' }, { name: 'msg', value: 'msg' }))
      .addStringOption(o => o.setName('periode').setDescription('jour/semaine').setRequired(true)
        .addChoices({ name: 'jour', value: 'jour' }, { name: 'semaine', value: 'semaine' }))
      .addRoleOption(o => o.setName('role').setDescription('Rôle').setRequired(true)))
    .addSubcommand(s => s.setName('off').setDescription('Désactive un rôle star')
      .addStringOption(o => o.setName('type').setDescription('voc/msg').setRequired(true)
        .addChoices({ name: 'voc', value: 'voc' }, { name: 'msg', value: 'msg' }))
      .addStringOption(o => o.setName('periode').setDescription('jour/semaine').setRequired(true)
        .addChoices({ name: 'jour', value: 'jour' }, { name: 'semaine', value: 'semaine' })))
    .addSubcommand(s => s.setName('roles').setDescription('Liste les rôles star'))
    .addSubcommand(s => s.setName('allow').setDescription('Autorise un rôle')
      .addRoleOption(o => o.setName('role').setDescription('Rôle').setRequired(true)))
    .addSubcommand(s => s.setName('deny').setDescription('Interdit un rôle')
      .addRoleOption(o => o.setName('role').setDescription('Rôle').setRequired(true))),

  async execute(ctx, args = []) {
    const isSlash = ctx.isChatInputCommand?.();
    const sub = isSlash ? ctx.options.getSubcommand() : args[0];
    const guildId = ctx.guild.id;
    const reply = (e) => isSlash ? ctx.reply({ embeds: [e] }) : ctx.reply({ embeds: [e] });

    if (sub === 'on') {
      const type = isSlash ? ctx.options.getString('type') : args[1];
      const period = isSlash ? ctx.options.getString('periode') : args[2];
      const role = isSlash ? ctx.options.getRole('role') : ctx.guild.roles.cache.get(args[3]?.replace(/\D/g, ''));
      db.prepare('INSERT OR REPLACE INTO star_roles (guild_id, role_id, type, period) VALUES (?, ?, ?, ?)').run(guildId, role.id, type, period);
      return reply(successEmbed(`Rôle star ${type}/${period} : ${role.name}.`));
    }
    if (sub === 'off') {
      const type = isSlash ? ctx.options.getString('type') : args[1];
      const period = isSlash ? ctx.options.getString('periode') : args[2];
      db.prepare('DELETE FROM star_roles WHERE guild_id = ? AND type = ? AND period = ?').run(guildId, type, period);
      return reply(successEmbed(`Rôle star ${type}/${period} désactivé.`));
    }
    if (sub === 'roles') {
      const rows = db.prepare('SELECT * FROM star_roles WHERE guild_id = ?').all(guildId);
      const text = rows.map(r => `• ${r.type}/${r.period} → <@&${r.role_id}>`).join('\n') || 'Aucun.';
      return reply(new EmbedBuilder().setColor(0x8B5CF6).setTitle('Rôles star').setDescription(text));
    }
    if (sub === 'allow' || sub === 'deny') {
      const role = isSlash ? ctx.options.getRole('role') : ctx.guild.roles.cache.get(args[1]?.replace(/\D/g, ''));
      db.prepare('INSERT OR REPLACE INTO star_allow (guild_id, role_id, allowed) VALUES (?, ?, ?)')
        .run(guildId, role.id, sub === 'allow' ? 1 : 0);
      return reply(successEmbed(`${role.name} : ${sub === 'allow' ? 'autorisé' : 'interdit'}.`));
    }
  },
};