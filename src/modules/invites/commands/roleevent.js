import { SlashCommandBuilder, EmbedBuilder } from 'discord.js';
import db from '../../../database/db.js';
import { successEmbed } from '../../../utils/embeds.js';

export default {
  name: 'roleevent',
  description: 'Gère les rôles d\'event',
  data: new SlashCommandBuilder()
    .setName('roleevent')
    .setDescription('Gère les rôles d\'event')
    .addSubcommand(s => s.setName('add').setDescription('Ajoute un rôle')
      .addRoleOption(o => o.setName('role').setDescription('Rôle').setRequired(true))
      .addIntegerOption(o => o.setName('events').setDescription('Events').setRequired(true)))
    .addSubcommand(s => s.setName('del').setDescription('Supprime un rôle')
      .addRoleOption(o => o.setName('role').setDescription('Rôle').setRequired(true)))
    .addSubcommand(s => s.setName('list').setDescription('Liste les rôles')),

  async execute(ctx, args = []) {
    const isSlash = ctx.isChatInputCommand?.();
    const sub = isSlash ? ctx.options.getSubcommand() : args[0];
    const guildId = ctx.guild.id;
    const reply = (e) => isSlash ? ctx.reply({ embeds: [e] }) : ctx.reply({ embeds: [e] });

    if (sub === 'add') {
      const role = isSlash ? ctx.options.getRole('role') : ctx.guild.roles.cache.get(args[1]?.replace(/\D/g, ''));
      const n = isSlash ? ctx.options.getInteger('events') : parseInt(args[2]);
      db.prepare('INSERT OR REPLACE INTO event_roles (guild_id, role_id, events) VALUES (?, ?, ?)').run(guildId, role.id, n);
      return reply(successEmbed(`${role.name} → ${n} events.`));
    }
    if (sub === 'del') {
      const role = isSlash ? ctx.options.getRole('role') : ctx.guild.roles.cache.get(args[1]?.replace(/\D/g, ''));
      db.prepare('DELETE FROM event_roles WHERE guild_id = ? AND role_id = ?').run(guildId, role.id);
      return reply(successEmbed('Rôle retiré.'));
    }
    if (sub === 'list') {
      const rows = db.prepare('SELECT * FROM event_roles WHERE guild_id = ? ORDER BY events ASC').all(guildId);
      const text = rows.map(r => `• <@&${r.role_id}> → ${r.events} events`).join('\n') || 'Aucun.';
      return reply(new EmbedBuilder().setColor(0x8B5CF6).setTitle('Rôles d\'event').setDescription(text));
    }
  },
};