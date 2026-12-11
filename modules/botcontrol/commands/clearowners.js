import { SlashCommandBuilder } from 'discord.js';
import db from '../../../database/db.js';
import { successEmbed } from '../../../utils/embeds.js';
import { isOwner } from '../../../utils/permissions.js';

export default {
  name: 'clearowners',
  description: 'Supprime tous les owners',
  data: new SlashCommandBuilder().setName('clearowners').setDescription('Supprime tous les owners'),
  async execute(ctx) {
    const isSlash = ctx.isChatInputCommand?.();
    if (!isOwner(ctx.user?.id || ctx.author.id)) return;
    db.prepare('DELETE FROM owners').run();
    const e = successEmbed('Tous les owners supprimés.');
    isSlash ? ctx.reply({ embeds: [e] }) : ctx.reply({ embeds: [e] });
  },
};