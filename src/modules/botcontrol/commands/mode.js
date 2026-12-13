import { SlashCommandBuilder } from 'discord.js';
import db from '../../../database/db.js';
import { successEmbed } from '../../../utils/embeds.js';
import { isAdmin } from '../../../utils/permissions.js';

export default {
  name: 'mode',
  description: 'Change le mode des commandes',
  data: new SlashCommandBuilder()
    .setName('mode')
    .setDescription('Change le mode des commandes')
    .addStringOption(o => o.setName('mode').setDescription('text/hybrid/slash').setRequired(true)
      .addChoices(
        { name: 'text', value: 'text' },
        { name: 'hybrid', value: 'hybrid' },
        { name: 'slash', value: 'slash' },
      )),
  async execute(ctx, args = []) {
    const isSlash = ctx.isChatInputCommand?.();
    if (!isAdmin(ctx.member)) return;
    const mode = isSlash ? ctx.options.getString('mode') : args[0];
    db.prepare('UPDATE guilds SET mode = ? WHERE id = ?').run(mode, ctx.guild.id);
    const e = successEmbed(`Mode : ${mode}.`);
    isSlash ? ctx.reply({ embeds: [e] }) : ctx.reply({ embeds: [e] });
  },
};