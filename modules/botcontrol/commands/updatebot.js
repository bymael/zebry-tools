import { SlashCommandBuilder } from 'discord.js';
import { successEmbed } from '../../../utils/embeds.js';
import { isOwner } from '../../../utils/permissions.js';

export default {
  name: 'updatebot',
  description: 'Met à jour le bot',
  data: new SlashCommandBuilder().setName('updatebot').setDescription('Met à jour le bot'),
  async execute(ctx, args, client) {
    const isSlash = ctx.isChatInputCommand?.();
    if (!isOwner(ctx.user?.id || ctx.author.id)) return;
    const e = successEmbed('Redémarrage...');
    isSlash ? ctx.reply({ embeds: [e] }) : ctx.reply({ embeds: [e] });
    setTimeout(() => process.exit(0), 2000);
  },
};