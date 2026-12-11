import { SlashCommandBuilder, EmbedBuilder } from 'discord.js';
import { config } from '../../../config.js';

export default {
  name: 'mybots',
  description: 'Liens d\'invitation des bots',
  data: new SlashCommandBuilder().setName('mybots').setDescription('Liens d\'invitation'),
  async execute(ctx) {
    const isSlash = ctx.isChatInputCommand?.();
    const link = `https://discord.com/oauth2/authorize?client_id=${config.clientId}&scope=bot+applications.commands&permissions=8`;
    const embed = new EmbedBuilder().setColor(config.colors.primary).setTitle('🤖 Zebry-Tools').setDescription(`[Inviter](${link})`);
    isSlash ? ctx.reply({ embeds: [embed] }) : ctx.reply({ embeds: [embed] });
  },
};