import { SlashCommandBuilder, EmbedBuilder } from 'discord.js';
import db from '../../../database/db.js';
import { config } from '../../../config.js';

export default {
  name: 'listjoin',
  description: 'Historique des joins d\'un membre',
  data: new SlashCommandBuilder()
    .setName('listjoin')
    .setDescription('Historique des joins')
    .addUserOption(o => o.setName('membre').setDescription('Membre')),

  async execute(ctx, args = []) {
    const isSlash = ctx.isChatInputCommand?.();
    const target = isSlash ? (ctx.options.getUser('membre') || ctx.user) : (ctx.mentions.users.first() || ctx.author);
    const rows = db.prepare('SELECT * FROM invite_log WHERE guild_id = ? AND member_id = ? ORDER BY joined_at DESC LIMIT 20')
      .all(ctx.guild.id, target.id);
    const text = rows.map(r => `• Join : ${new Date(r.joined_at).toLocaleString('fr')} ${r.left_at ? `| Leave : ${new Date(r.left_at).toLocaleString('fr')}` : ''}`).join('\n') || 'Aucun.';
    const embed = new EmbedBuilder().setColor(config.colors.primary).setTitle(`Historique de ${target.username}`).setDescription(text);
    isSlash ? ctx.reply({ embeds: [embed] }) : ctx.reply({ embeds: [embed] });
  },
};