import { SlashCommandBuilder } from 'discord.js';
import { successEmbed } from '../../../utils/embeds.js';

export default {
  name: 'helptype',
  description: 'Change le type de menu help',
  data: new SlashCommandBuilder()
    .setName('helptype')
    .setDescription('Change le type de menu help')
    .addStringOption(o => o.setName('type').setDescription('button/select/hybrid').setRequired(true)
      .addChoices(
        { name: 'button', value: 'button' },
        { name: 'select', value: 'select' },
        { name: 'hybrid', value: 'hybrid' },
      )),
  async execute(ctx, args = []) {
    const isSlash = ctx.isChatInputCommand?.();
    const type = isSlash ? ctx.options.getString('type') : args[0];
    const e = successEmbed(`Type de help : ${type}.`);
    isSlash ? ctx.reply({ embeds: [e] }) : ctx.reply({ embeds: [e] });
  },
};