import { SlashCommandBuilder } from 'discord.js';
import db from '../../../database/db.js';
import { successEmbed } from '../../../utils/embeds.js';
import { isAdmin } from '../../../utils/permissions.js';

export default {
  name: 'resetallstats',
  description: 'Réinitialise toutes les statistiques',
  data: new SlashCommandBuilder().setName('resetallstats').setDescription('Réinitialise toutes les statistiques'),
  async execute(ctx) {
    const isSlash = ctx.isChatInputCommand?.();
    if (!isAdmin(ctx.member)) return;
    db.prepare('UPDATE users SET messages = 0, voice_seconds = 0 WHERE guild_id = ?').run(ctx.guild.id);
    isSlash ? ctx.reply({ embeds: [successEmbed('Statistiques réinitialisées.')] }) : ctx.reply({ embeds: [successEmbed('Statistiques réinitialisées.')] });
  },
};