import { SlashCommandBuilder } from 'discord.js';
import { infoEmbed } from '../../../utils/embeds.js';

export default {
  name: 'zebry',
  description: 'Serveur support de Zebry-Tools',
  data: new SlashCommandBuilder().setName('zebry').setDescription('Serveur support'),
  async execute(ctx) {
    const isSlash = ctx.isChatInputCommand?.();
    const embed = infoEmbed('🦓 Zebry-Tools', 'Rejoins le serveur support : [clique ici](https://discord.gg/ton-invite)');
    isSlash ? ctx.reply({ embeds: [embed] }) : ctx.reply({ embeds: [embed] });
  },
};