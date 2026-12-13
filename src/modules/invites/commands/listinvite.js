import { SlashCommandBuilder, EmbedBuilder } from 'discord.js';
import db from '../../../database/db.js';
import { config } from '../../../config.js';

export default {
  name: 'listinvite',
  description: 'Liste les membres invités par un utilisateur',
  data: new SlashCommandBuilder()
    .setName('listinvite')
    .setDescription('Liste les membres invités')
    .addUserOption(o => o.setName('membre').setDescription('Membre')),

  async execute(ctx, args = []) {
    const isSlash = ctx.isChatInputCommand?.();
    const target = isSlash ? (ctx.options.getUser('membre') || ctx.user) : (ctx.mentions.users.first() || ctx.author);
    const rows = db.prepare('SELECT * FROM invite_log WHERE guild_id = ? AND inviter_id = ? ORDER BY joined_at DESC LIMIT 20')
      .all(ctx.guild.id, target.id);
    const text = rows.map(r => `• <@${r.member_id}> — ${new Date(r.joined_at).toLocaleDateString('fr')}`).join('\n') || 'Aucun.';
    const embed = new EmbedBuilder().setColor(config.colors.primary).setTitle(`Invités par ${target.username}`).setDescription(text);
    isSlash ? ctx.reply({ embeds: [embed] }) : ctx.reply({ embeds: [embed] });
  },
};