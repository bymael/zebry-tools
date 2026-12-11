import { SlashCommandBuilder } from 'discord.js';
import { successEmbed } from '../../../utils/embeds.js';
import { isOwner } from '../../../utils/permissions.js';

export default {
  name: 'status',
  description: 'Change le statut du bot',
  data: new SlashCommandBuilder()
    .setName('status')
    .setDescription('Change le statut du bot')
    .addStringOption(o => o.setName('etat').setDescription('online/idle/dnd/invisible').setRequired(true)
      .addChoices(
        { name: 'online', value: 'online' },
        { name: 'idle', value: 'idle' },
        { name: 'dnd', value: 'dnd' },
        { name: 'invisible', value: 'invisible' },
      )),
  async execute(ctx, args = [], client) {
    const isSlash = ctx.isChatInputCommand?.();
    if (!isOwner(ctx.user?.id || ctx.author.id)) return;
    const etat = isSlash ? ctx.options.getString('etat') : args[0];
    client.user.setStatus(etat);
    const e = successEmbed(`Statut : ${etat}.`);
    isSlash ? ctx.reply({ embeds: [e] }) : ctx.reply({ embeds: [e] });
  },
};