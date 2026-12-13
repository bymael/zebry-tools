import { SlashCommandBuilder, EmbedBuilder } from 'discord.js';
import db from '../../../database/db.js';
import { config } from '../../../config.js';

export default {
  name: 'prevnames',
  description: 'Affiche les anciens pseudos d\'un membre',
  data: new SlashCommandBuilder()
    .setName('prevnames')
    .setDescription('Anciens pseudos')
    .addUserOption(o => o.setName('membre').setDescription('Membre')),
  async execute(ctx, args = []) {
    const isSlash = ctx.isChatInputCommand?.();
    const target = isSlash ? (ctx.options.getUser('membre') || ctx.user) : (ctx.mentions.users.first() || ctx.author);
    const rows = db.prepare('SELECT * FROM prevnames WHERE guild_id = ? AND user_id = ? ORDER BY changed_at DESC LIMIT 20')
      .all(ctx.guild.id, target.id);
    const text = rows.map(r => `• ${r.old_name} — <t:${Math.floor(r.changed_at / 1000)}:R>`).join('\n') || 'Aucun.';
    const embed = new EmbedBuilder().setColor(config.colors.primary).setTitle(`Anciens pseudos de ${target.username}`).setDescription(text);
    isSlash ? ctx.reply({ embeds: [embed] }) : ctx.reply({ embeds: [embed] });
  },
};