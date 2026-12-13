import { SlashCommandBuilder, EmbedBuilder } from 'discord.js';
import db from '../../../database/db.js';
import { successEmbed } from '../../../utils/embeds.js';

export default {
  name: 'roleboost',
  description: 'Gère les rôles de boost',
  data: new SlashCommandBuilder()
    .setName('roleboost')
    .setDescription('Gère les rôles de boost')
    .addSubcommand(s => s.setName('add').setDescription('Ajoute un rôle')
      .addRoleOption(o => o.setName('role').setDescription('Rôle').setRequired(true))
      .addIntegerOption(o => o.setName('minutes').setDescription('Minutes').setRequired(true)))
    .addSubcommand(s => s.setName('del').setDescription('Supprime un rôle')
      .addRoleOption(o => o.setName('role').setDescription('Rôle').setRequired(true)))
    .addSubcommand(s => s.setName('cumul').setDescription('Cumul')
      .addStringOption(o => o.setName('etat').setDescription('on/off').setRequired(true)
        .addChoices({ name: 'on', value: 'on' }, { name: 'off', value: 'off' })))
    .addSubcommand(s => s.setName('list').setDescription('Liste les rôles')),

  async execute(ctx, args = []) {
    const isSlash = ctx.isChatInputCommand?.();
    const sub = isSlash ? ctx.options.getSubcommand() : args[0];
    const guildId = ctx.guild.id;
    const reply = (e) => isSlash ? ctx.reply({ embeds: [e] }) : ctx.reply({ embeds: [e] });

    if (sub === 'add') {
      const role = isSlash ? ctx.options.getRole('role') : ctx.guild.roles.cache.get(args[1]?.replace(/\D/g, ''));
      const min = isSlash ? ctx.options.getInteger('minutes') : parseInt(args[2]);
      db.prepare('INSERT OR REPLACE INTO boost_roles (guild_id, role_id, minutes) VALUES (?, ?, ?)').run(guildId, role.id, min);
      return reply(successEmbed(`${role.name} → ${min} min.`));
    }
    if (sub === 'del') {
      const role = isSlash ? ctx.options.getRole('role') : ctx.guild.roles.cache.get(args[1]?.replace(/\D/g, ''));
      db.prepare('DELETE FROM boost_roles WHERE guild_id = ? AND role_id = ?').run(guildId, role.id);
      return reply(successEmbed('Rôle retiré.'));
    }
    if (sub === 'cumul') {
      const etat = isSlash ? ctx.options.getString('etat') : args[1];
      db.prepare('UPDATE guilds SET role_boost_cumul = ? WHERE id = ?').run(etat === 'on' ? 1 : 0, guildId);
      return reply(successEmbed(`Cumul : ${etat}.`));
    }
    if (sub === 'list') {
      const rows = db.prepare('SELECT * FROM boost_roles WHERE guild_id = ? ORDER BY minutes ASC').all(guildId);
      const text = rows.map(r => `• <@&${r.role_id}> → ${r.minutes} min`).join('\n') || 'Aucun.';
      return reply(new EmbedBuilder().setColor(0x8B5CF6).setTitle('Rôles de boost').setDescription(text));
    }
  },
};