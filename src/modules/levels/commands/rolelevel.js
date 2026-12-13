import { SlashCommandBuilder, EmbedBuilder } from 'discord.js';
import db from '../../../database/db.js';
import { successEmbed, errorEmbed } from '../../../utils/embeds.js';

export default {
  name: 'rolelevel',
  description: 'Gère les rôles de niveau',
  data: new SlashCommandBuilder()
    .setName('rolelevel')
    .setDescription('Gère les rôles de niveau')
    .addSubcommand(s => s.setName('add').setDescription('Ajoute un rôle')
      .addRoleOption(o => o.setName('role').setDescription('Rôle').setRequired(true))
      .addIntegerOption(o => o.setName('niveau').setDescription('Niveau').setRequired(true)))
    .addSubcommand(s => s.setName('del').setDescription('Supprime un rôle')
      .addRoleOption(o => o.setName('role').setDescription('Rôle').setRequired(true)))
    .addSubcommand(s => s.setName('cumul').setDescription('Cumul des rôles')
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
      const lvl = isSlash ? ctx.options.getInteger('niveau') : parseInt(args[2]);
      db.prepare('INSERT OR REPLACE INTO level_roles (guild_id, role_id, level) VALUES (?, ?, ?)').run(guildId, role.id, lvl);
      return reply(successEmbed(`${role.name} → niveau ${lvl}.`));
    }
    if (sub === 'del') {
      const role = isSlash ? ctx.options.getRole('role') : ctx.guild.roles.cache.get(args[1]?.replace(/\D/g, ''));
      db.prepare('DELETE FROM level_roles WHERE guild_id = ? AND role_id = ?').run(guildId, role.id);
      return reply(successEmbed('Rôle retiré.'));
    }
    if (sub === 'cumul') {
      const etat = isSlash ? ctx.options.getString('etat') : args[1];
      db.prepare('UPDATE guilds SET role_level_cumul = ? WHERE id = ?').run(etat === 'on' ? 1 : 0, guildId);
      return reply(successEmbed(`Cumul : ${etat}.`));
    }
    if (sub === 'list') {
      const rows = db.prepare('SELECT * FROM level_roles WHERE guild_id = ? ORDER BY level ASC').all(guildId);
      const text = rows.map(r => `• <@&${r.role_id}> → niveau ${r.level}`).join('\n') || 'Aucun.';
      return reply(new EmbedBuilder().setColor(0x8B5CF6).setTitle('Rôles de niveau').setDescription(text));
    }
  },
};