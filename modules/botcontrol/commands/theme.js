import { SlashCommandBuilder } from 'discord.js';
import db from '../../../database/db.js';
import { successEmbed } from '../../../utils/embeds.js';
import { isAdmin } from '../../../utils/permissions.js';

export default {
  name: 'theme',
  description: 'Change la couleur des embeds',
  data: new SlashCommandBuilder()
    .setName('theme')
    .setDescription('Change la couleur des embeds')
    .addStringOption(o => o.setName('couleur').setDescription('Hex (#RRGGBB)').setRequired(true)),
  async execute(ctx, args = []) {
    const isSlash = ctx.isChatInputCommand?.();
    if (!isAdmin(ctx.member)) return;
    const color = isSlash ? ctx.options.getString('couleur') : args[0];
    db.prepare('UPDATE guilds SET theme = ? WHERE id = ?').run(color, ctx.guild.id);
    const e = successEmbed(`Thème : ${color}.`);
    isSlash ? ctx.reply({ embeds: [e] }) : ctx.reply({ embeds: [e] });
  },
};