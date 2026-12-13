import { SlashCommandBuilder, EmbedBuilder } from 'discord.js';
import db from '../../../database/db.js';
import { successEmbed } from '../../../utils/embeds.js';

export default {
  name: 'roleancient',
  description: 'Gère les rôles d\'ancienneté',
  data: new SlashCommandBuilder()
    .setName('roleancient')
    .setDescription('Gère les rôles d\'ancienneté')
    .addSubcommand(s => s.setName('add').setDescription('Ajoute un rôle')
      .addRoleOption(o => o.setName('role').setDescription('Rôle').setRequired(true))
      .addIntegerOption(o => o.setName('jours').setDescription('Jours').setRequired(true)))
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
      const days = isSlash ? ctx.options.getInteger('jours') : parseInt(args[2]);
      db.prepare('INSERT OR REPLACE INTO ancient_roles (guild_id, role_id, days) VALUES (?, ?, ?)').run(guildId, role.id, days);
      return reply(successEmbed(`${role.name} → ${days} jours.`));
    }
    if (sub === 'del') {
      const role = isSlash ? ctx.options.getRole('role') : ctx.guild.roles.cache.get(args[1]?.replace(/\D/g, ''));
      db.prepare('DELETE FROM ancient_roles WHERE guild_id = ? AND role_id = ?').run(guildId, role.id);
      return reply(successEmbed('Rôle retiré.'));
    }
    if (sub === 'cumul') {
      const etat = isSlash ? ctx.options.getString('etat') : args[1];
      db.prepare('UPDATE guilds SET role_ancient_cumul = ? WHERE id = ?').run(etat === 'on' ? 1 : 0, guildId);
      return reply(successEmbed(`Cumul : ${etat}.`));
    }
    if (sub === 'list') {
      const rows = db.prepare('SELECT * FROM ancient_roles WHERE guild_id = ? ORDER BY days ASC').all(guildId);
      const text = rows.map(r => `• <@&${r.role_id}> → ${r.days} jours`).join('\n') || 'Aucun.';
      return reply(new EmbedBuilder().setColor(0x8B5CF6).setTitle('Rôles d\'ancienneté').setDescription(text));
    }
  },
};