import { SlashCommandBuilder } from 'discord.js';
import { successEmbed } from '../../../utils/embeds.js';
import { isOwner } from '../../../utils/permissions.js';

export default {
  name: 'setpic',
  description: 'Change la photo de profil du bot',
  data: new SlashCommandBuilder()
    .setName('setpic')
    .setDescription('Change la photo de profil du bot')
    .addStringOption(o => o.setName('url').setDescription('URL de l\'image').setRequired(true)),
  async execute(ctx, args = [], client) {
    const isSlash = ctx.isChatInputCommand?.();
    if (!isOwner(ctx.user?.id || ctx.author.id)) return;
    const url = isSlash ? ctx.options.getString('url') : args[0];
    await client.user.setAvatar(url);
    const e = successEmbed('Photo de profil mise à jour.');
    isSlash ? ctx.reply({ embeds: [e] }) : ctx.reply({ embeds: [e] });
  },
};