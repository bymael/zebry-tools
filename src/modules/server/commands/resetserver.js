import { SlashCommandBuilder } from 'discord.js';
import db from '../../../database/db.js';
import { successEmbed } from '../../../utils/embeds.js';
import { isAdmin } from '../../../utils/permissions.js';

export default {
  name: 'resetserver',
  description: 'Réinitialise tous les paramètres du serveur',
  data: new SlashCommandBuilder().setName('resetserver').setDescription('Réinitialise tous les paramètres'),
  async execute(ctx) {
    const isSlash = ctx.isChatInputCommand?.();
    if (!isAdmin(ctx.member)) return;
    db.prepare('DELETE FROM guilds WHERE id = ?').run(ctx.guild.id);
    db.prepare('DELETE FROM users WHERE guild_id = ?').run(ctx.guild.id);
    db.prepare('DELETE FROM invites WHERE guild_id = ?').run(ctx.guild.id);
    db.prepare('DELETE FROM level_roles WHERE guild_id = ?').run(ctx.guild.id);
    db.prepare('DELETE FROM invite_roles WHERE guild_id = ?').run(ctx.guild.id);
    db.prepare('DELETE FROM counters WHERE guild_id = ?').run(ctx.guild.id);
    const e = successEmbed('Serveur réinitialisé.');
    isSlash ? ctx.reply({ embeds: [e] }) : ctx.reply({ embeds: [e] });
  },
};