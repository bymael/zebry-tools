import { SlashCommandBuilder } from 'discord.js';
import { successEmbed } from '../../../utils/embeds.js';
import { isOwner } from '../../../utils/permissions.js';

export default {
  name: 'autoupdate',
  description: 'Active/désactive l\'autoupdate',
  data: new SlashCommandBuilder()
    .setName('autoupdate')
    .setDescription('Active/désactive l\'autoupdate')
    .addStringOption(o => o.setName('etat').setDescription('on/off').setRequired(true)
      .addChoices({ name: 'on', value: 'on' }, { name: 'off', value: 'off' })),
  async execute(ctx, args = []) {
    const isSlash = ctx.isChatInputCommand?.();
    if (!isOwner(ctx.user?.id || ctx.author.id)) return;
    const etat = isSlash ? ctx.options.getString('etat') : args[0];
    const e = successEmbed(`Autoupdate : ${etat}.`);
    isSlash ? ctx.reply({ embeds: [e] }) : ctx.reply({ embeds: [e] });
  },
};