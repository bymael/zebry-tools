import { SlashCommandBuilder, EmbedBuilder } from 'discord.js';
import db from '../../../database/db.js';
import { config } from '../../../config.js';

export default {
  name: 'replb',
  description: 'Classement des réputations',
  data: new SlashCommandBuilder().setName('replb').setDescription('Classement des réputations'),
  async execute(ctx) {
    const isSlash = ctx.isChatInputCommand?.();
    const rows = db.prepare('SELECT * FROM users WHERE guild_id = ? ORDER BY reputation DESC LIMIT 10').all(ctx.guild.id);
    const text = rows.map((r, i) => `**${i + 1}.** <@${r.user_id}> — ${r.reputation} pts`).join('\n') || 'Aucune donnée.';
    const embed = new EmbedBuilder().setColor(config.colors.primary).setTitle('🏆 Réputations').setDescription(text);
    isSlash ? ctx.reply({ embeds: [embed] }) : ctx.reply({ embeds: [embed] });
  },
};