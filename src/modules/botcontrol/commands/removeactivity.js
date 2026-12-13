import { SlashCommandBuilder } from 'discord.js';
import { successEmbed } from '../../../utils/embeds.js';
import { isOwner } from '../../../utils/permissions.js';

export default {
  name: 'removeactivity',
  description: 'Supprime l\'activité du bot',
  data: new SlashCommandBuilder().setName('removeactivity').setDescription('Supprime l\'activité du bot'),
  async execute(ctx, args, client) {
    const isSlash = ctx.isChatInputCommand?.();
    if (!isOwner(ctx.user?.id || ctx.author.id)) return;
    client.user.setActivity(null);
    const e = successEmbed('Activité supprimée.');
    isSlash ? ctx.reply({ embeds: [e] }) : ctx.reply({ embeds: [e] });
  },
};