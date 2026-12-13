import { SlashCommandBuilder, EmbedBuilder } from 'discord.js';
import { config } from '../../../config.js';

export default {
  name: 'changelog',
  description: 'Historique des changements',
  data: new SlashCommandBuilder().setName('changelog').setDescription('Historique des changements'),
  async execute(ctx) {
    const isSlash = ctx.isChatInputCommand?.();
    const embed = new EmbedBuilder()
      .setColor(config.colors.primary)
      .setTitle('📜 Changelog — Zebry-Tools')
      .setDescription('**v1.0.0**\n• Version initiale de Zebry-Tools.');
    isSlash ? ctx.reply({ embeds: [embed] }) : ctx.reply({ embeds: [embed] });
  },
};