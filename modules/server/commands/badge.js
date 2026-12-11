import { SlashCommandBuilder, EmbedBuilder } from 'discord.js';
import { config } from '../../../config.js';

export default {
  name: 'badge',
  description: 'Affiche les membres et rôles ayant un badge',
  data: new SlashCommandBuilder()
    .setName('badge')
    .setDescription('Affiche les membres et rôles ayant un badge')
    .addStringOption(o => o.setName('emoji').setDescription('Emoji du badge').setRequired(true)),
  async execute(ctx, args = []) {
    const isSlash = ctx.isChatInputCommand?.();
    const emoji = isSlash ? ctx.options.getString('emoji') : args[0];
    const embed = new EmbedBuilder()
      .setColor(config.colors.primary)
      .setTitle(`Badge ${emoji}`)
      .setDescription('Fonctionnalité : liste des membres avec un badge de profil.');
    isSlash ? ctx.reply({ embeds: [embed] }) : ctx.reply({ embeds: [embed] });
  },
};