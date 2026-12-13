import { SlashCommandBuilder, EmbedBuilder } from 'discord.js';
import db from '../../../database/db.js';
import { config } from '../../../config.js';

export default {
  name: 'invite',
  description: "Affiche les invitations d'un membre",
  data: new SlashCommandBuilder()
    .setName('invite')
    .setDescription("Invitations d'un membre")
    .addUserOption(o => o.setName('membre').setDescription('Membre')),

  async execute(ctx, args = []) {
    const isSlash = ctx.isChatInputCommand?.();
    const target = isSlash ? (ctx.options.getUser('membre') || ctx.user) : (ctx.mentions.users.first() || ctx.author);
    const row = db.prepare('SELECT * FROM invites WHERE guild_id = ? AND user_id = ?').get(ctx.guild.id, target.id) || {};
    const total = (row.normal ?? 0) + (row.bonus ?? 0);

    const embed = new EmbedBuilder()
      .setColor(config.colors.primary)
      .setTitle(`📨 Invitations de ${target.username}`)
      .addFields(
        { name: 'Total', value: `**${total}**`, inline: true },
        { name: 'Normales', value: `${row.normal ?? 0}`, inline: true },
        { name: 'Bonus', value: `${row.bonus ?? 0}`, inline: true },
      );
    isSlash ? ctx.reply({ embeds: [embed] }) : ctx.reply({ embeds: [embed] });
  },
};