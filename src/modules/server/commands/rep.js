import { SlashCommandBuilder } from 'discord.js';
import db, { getUser } from '../../../database/db.js';
import { successEmbed, errorEmbed } from '../../../utils/embeds.js';

export default {
  name: 'rep',
  description: 'Donne un point de réputation',
  data: new SlashCommandBuilder()
    .setName('rep')
    .setDescription('Donne un point de réputation')
    .addUserOption(o => o.setName('membre').setDescription('Membre').setRequired(true)),
  async execute(ctx, args = []) {
    const isSlash = ctx.isChatInputCommand?.();
    const target = isSlash ? ctx.options.getUser('membre') : ctx.mentions.users.first();
    if (!target || target.id === ctx.author?.id || target.id === ctx.user?.id) {
      const e = errorEmbed('Cible invalide.');
      return isSlash ? ctx.reply({ embeds: [e], ephemeral: true }) : ctx.reply({ embeds: [e] });
    }
    const u = getUser(ctx.guild.id, target.id);
    db.prepare('UPDATE users SET reputation = reputation + 1 WHERE guild_id = ? AND user_id = ?').run(ctx.guild.id, target.id);
    const e = successEmbed(`+1 réputation à ${target.username} (total : ${u.reputation + 1}).`);
    isSlash ? ctx.reply({ embeds: [e] }) : ctx.reply({ embeds: [e] });
  },
};