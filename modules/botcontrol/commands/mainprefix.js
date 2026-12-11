import { SlashCommandBuilder } from 'discord.js';
import { successEmbed } from '../../../utils/embeds.js';
import { isOwner } from '../../../utils/permissions.js';

export default {
  name: 'mainprefix',
  description: 'Change le préfixe par défaut du bot',
  data: new SlashCommandBuilder()
    .setName('mainprefix')
    .setDescription('Change le préfixe par défaut du bot')
    .addStringOption(o => o.setName('prefix').setDescription('Préfixe').setRequired(true)),
  async execute(ctx, args = [], client) {
    const isSlash = ctx.isChatInputCommand?.();
    if (!isOwner(ctx.user?.id || ctx.author.id)) return;
    const prefix = isSlash ? ctx.options.getString('prefix') : args[0];
    client.prefix = prefix;
    const e = successEmbed(`Préfixe par défaut : ${prefix}.`);
    isSlash ? ctx.reply({ embeds: [e] }) : ctx.reply({ embeds: [e] });
  },
};