import { SlashCommandBuilder, EmbedBuilder } from 'discord.js';
import db from '../../../database/db.js';
import { successEmbed } from '../../../utils/embeds.js';

export default {
  name: 'roleinvite',
  description: 'Gère les rôles d\'invitation',
  data: new SlashCommandBuilder()
    .setName('roleinvite')
    .setDescription('Gère les rôles d\'invitation')
    .addSubcommand(s => s.setName('add').setDescription('Ajoute un rôle')
      .addRoleOption(o => o.setName('role').setDescription('Rôle').setRequired(true))
      .addIntegerOption(o => o.setName('invites').setDescription('Invitations').setRequired(true)))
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
      const n = isSlash ? ctx.options.getInteger('invites') : parseInt(args[2]);
      db.prepare('INSERT OR REPLACE INTO invite_roles (guild_id, role_id, invites) VALUES (?, ?, ?)').run(guildId, role.id, n);
      return reply(successEmbed(`${role.name} → ${n} invites.`));
    }
    if (sub === 'del') {
      const role = isSlash ? ctx.options.getRole('role') : ctx.guild.roles.cache.get(args[1]?.replace(/\D/g, ''));
      db.prepare('DELETE FROM invite_roles WHERE guild_id = ? AND role_id = ?').run(guildId, role.id);
      return reply(successEmbed('Rôle retiré.'));
    }
    if (sub === 'cumul') {
      const etat = isSlash ? ctx.options.getString('etat') : args[1];
      db.prepare('UPDATE guilds SET role_invite_cumul = ? WHERE id = ?').run(etat === 'on' ? 1 : 0, guildId);
      return reply(successEmbed(`Cumul : ${etat}.`));
    }
    if (sub === 'list') {
      const rows = db.prepare('SELECT * FROM invite_roles WHERE guild_id = ? ORDER BY invites ASC').all(guildId);
      const text = rows.map(r => `• <@&${r.role_id}> → ${r.invites} invites`).join('\n') || 'Aucun.';
      return reply(new EmbedBuilder().setColor(0x8B5CF6).setTitle('Rôles d\'invitation').setDescription(text));
    }
  },
};