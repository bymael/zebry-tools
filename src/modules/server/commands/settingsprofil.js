import { SlashCommandBuilder, EmbedBuilder } from 'discord.js';
import db from '../../../database/db.js';
import { config } from '../../../config.js';

export default {
  name: 'settingsprofil',
  description: 'Configure les profils',
  data: new SlashCommandBuilder().setName('settingsprofil').setDescription('Configure les profils'),
  async execute(ctx) {
    const isSlash = ctx.isChatInputCommand?.();
    const fields = db.prepare('SELECT DISTINCT field FROM profiles WHERE guild_id = ?').all(ctx.guild.id);
    const embed = new EmbedBuilder()
      .setColor(config.colors.primary)
      .setTitle('⚙️ Champs de profil')
      .setDescription(fields.map(f => `• ${f.field}`).join('\n') || 'Aucun champ défini.');
    isSlash ? ctx.reply({ embeds: [embed] }) : ctx.reply({ embeds: [embed] });
  },
};