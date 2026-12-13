import { SlashCommandBuilder } from 'discord.js';
import db from '../../../database/db.js';
import { successEmbed } from '../../../utils/embeds.js';

export default {
  name: 'fakelimit',
  description: 'Ignore les comptes trop récents',
  data: new SlashCommandBuilder()
    .setName('fakelimit')
    .setDescription('Ignore les comptes trop récents')
    .addIntegerOption(o => o.setName('jours').setDescription('Jours').setRequired(true)),

  async execute(ctx, args = []) {
    const isSlash = ctx.isChatInputCommand?.();
    const days = isSlash ? ctx.options.getInteger('jours') : parseInt(args[0]);
    db.prepare('UPDATE guilds SET fakelimit = ? WHERE id = ?').run(days, ctx.guild.id);
    isSlash ? ctx.reply({ embeds: [successEmbed(`Fakelimit : ${days} jours.`)] }) : ctx.reply({ embeds: [successEmbed(`Fakelimit : ${days} jours.`)] });
  },
};