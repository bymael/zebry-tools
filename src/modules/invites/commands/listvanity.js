import { SlashCommandBuilder, EmbedBuilder } from 'discord.js';
import { config } from '../../../config.js';

export default {
  name: 'listvanity',
  description: 'Liste les membres ayant rejoint via l\'URL personnalisée',
  data: new SlashCommandBuilder().setName('listvanity').setDescription('Membres via URL personnalisée'),
  async execute(ctx) {
    const isSlash = ctx.isChatInputCommand?.();
    const vanity = ctx.guild.vanityURLCode;
    if (!vanity) {
      const e = { color: config.colors.error, description: 'Ce serveur n\'a pas d\'URL personnalisée.' };
      return isSlash ? ctx.reply({ embeds: [e] }) : ctx.reply({ embeds: [e] });
    }
    const e = { color: config.colors.primary, title: 'URL personnalisée', description: `discord.gg/${vanity}` };
    isSlash ? ctx.reply({ embeds: [e] }) : ctx.reply({ embeds: [e] });
  },
};