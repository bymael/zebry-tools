import { SlashCommandBuilder } from 'discord.js';
import { infoEmbed } from '../../../utils/embeds.js';

export default {
  name: 'rolevoc',
  description: 'Gère les rôles donnés en vocal',
  data: new SlashCommandBuilder().setName('rolevoc').setDescription('Gère les rôles donnés en vocal'),
  async execute(ctx) {
    const isSlash = ctx.isChatInputCommand?.();
    const e = infoEmbed('🎙️ Rôles vocaux', 'Fonctionnalité en cours de développement.');
    isSlash ? ctx.reply({ embeds: [e] }) : ctx.reply({ embeds: [e] });
  },
};