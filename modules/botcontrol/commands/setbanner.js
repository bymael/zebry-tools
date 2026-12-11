import { SlashCommandBuilder } from 'discord.js';
import { successEmbed, errorEmbed } from '../../../utils/embeds.js';
import { isOwner } from '../../../utils/permissions.js';

export default {
  name: 'setbanner',
  description: 'Change la bannière du bot',
  data: new SlashCommandBuilder()
    .setName('setbanner')
    .setDescription('Change la bannière du bot')
    .addStringOption(o => o.setName('url').setDescription('URL de l\'image').setRequired(true)),
  async execute(ctx, args = [], client) {
    const isSlash = ctx.isChatInputCommand?.();
    if (!isOwner(ctx.user?.id || ctx.author.id)) return;
    const url = isSlash ? ctx.options.getString('url') : args[0];
    try {
      await client.user.setBanner(url);
      const e = successEmbed('Bannière mise à jour.');
      isSlash ? ctx.reply({ embeds: [e] }) : ctx.reply({ embeds: [e] });
    } catch {
      const e = errorEmbed('Impossible de mettre à jour (nécessite un serveur boosté).');
      isSlash ? ctx.reply({ embeds: [e] }) : ctx.reply({ embeds: [e] });
    }
  },
};