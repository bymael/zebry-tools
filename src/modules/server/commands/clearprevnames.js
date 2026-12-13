import { SlashCommandBuilder } from 'discord.js';
import db from '../../../database/db.js';
import { successEmbed } from '../../../utils/embeds.js';

export default {
  name: 'clearprevnames',
  description: 'Supprime vos anciens pseudos',
  data: new SlashCommandBuilder().setName('clearprevnames').setDescription('Supprime vos anciens pseudos'),
  async execute(ctx) {
    const isSlash = ctx.isChatInputCommand?.();
    db.prepare('DELETE FROM prevnames WHERE guild_id = ? AND user_id = ?').run(ctx.guild.id, ctx.user?.id || ctx.author.id);
    const e = successEmbed('Anciens pseudos supprimés.');
    isSlash ? ctx.reply({ embeds: [e] }) : ctx.reply({ embeds: [e] });
  },
};