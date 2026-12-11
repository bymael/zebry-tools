import { SlashCommandBuilder } from 'discord.js';
import { successEmbed } from '../../../utils/embeds.js';
import { isOwner } from '../../../utils/permissions.js';

export default {
  name: 'setname',
  description: 'Change le nom du bot',
  data: new SlashCommandBuilder()
    .setName('setname')
    .setDescription('Change le nom du bot')
    .addStringOption(o => o.setName('nom').setDescription('Nouveau nom').setRequired(true)),
  async execute(ctx, args = [], client) {
    const isSlash = ctx.isChatInputCommand?.();
    if (!isOwner(ctx.user?.id || ctx.author.id)) return;
    const name = isSlash ? ctx.options.getString('nom') : args.join(' ');
    await client.user.setUsername(name);
    const e = successEmbed(`Nom changé en **${name}**.`);
    isSlash ? ctx.reply({ embeds: [e] }) : ctx.reply({ embeds: [e] });
  },
};