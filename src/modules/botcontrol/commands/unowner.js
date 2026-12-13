import { SlashCommandBuilder } from 'discord.js';
import db from '../../../database/db.js';
import { successEmbed } from '../../../utils/embeds.js';
import { isOwner } from '../../../utils/permissions.js';

export default {
  name: 'unowner',
  description: 'Retire un owner',
  data: new SlashCommandBuilder()
    .setName('unowner')
    .setDescription('Retire un owner')
    .addUserOption(o => o.setName('membre').setDescription('Membre').setRequired(true)),
  async execute(ctx, args = []) {
    const isSlash = ctx.isChatInputCommand?.();
    if (!isOwner(ctx.user?.id || ctx.author.id)) return;
    const target = isSlash ? ctx.options.getUser('membre') : ctx.mentions.users.first();
    db.prepare('DELETE FROM owners WHERE user_id = ?').run(target.id);
    const e = successEmbed(`${target.username} n'est plus owner.`);
    isSlash ? ctx.reply({ embeds: [e] }) : ctx.reply({ embeds: [e] });
  },
};