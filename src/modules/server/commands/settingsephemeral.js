import { SlashCommandBuilder } from 'discord.js';
import { infoEmbed } from '../../../utils/embeds.js';

export default {
  name: 'settingsephemeral',
  description: 'Rend certaines commandes invisibles',
  data: new SlashCommandBuilder().setName('settingsephemeral').setDescription('Commandes invisibles'),
  async execute(ctx) {
    const isSlash = ctx.isChatInputCommand?.();
    const e = infoEmbed('⚙️ Ephemeral', 'Les réponses de ce bot sont déjà ephemeral pour les commandes admin.');
    isSlash ? ctx.reply({ embeds: [e], ephemeral: true }) : ctx.reply({ embeds: [e] });
  },
};