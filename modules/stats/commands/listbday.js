import { SlashCommandBuilder, EmbedBuilder } from 'discord.js';
import db from '../../../database/db.js';
import { config } from '../../../config.js';

export default {
  name: 'listbday',
  description: 'Liste des anniversaires',
  data: new SlashCommandBuilder().setName('listbday').setDescription('Liste des anniversaires'),
  async execute(ctx) {
    const isSlash = ctx.isChatInputCommand?.();
    const rows = db.prepare('SELECT user_id, birthday FROM users WHERE guild_id = ? AND birthday IS NOT NULL ORDER BY birthday ASC').all(ctx.guild.id);
    const text = rows.map(r => `• <@${r.user_id}> — ${r.birthday}`).join('\n') || 'Aucun.';
    const embed = new EmbedBuilder().setColor(config.colors.primary).setTitle('🎂 Anniversaires').setDescription(text);
    isSlash ? ctx.reply({ embeds: [embed] }) : ctx.reply({ embeds: [embed] });
  },
};