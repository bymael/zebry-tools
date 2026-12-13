import { SlashCommandBuilder, EmbedBuilder } from 'discord.js';
import db from '../../../database/db.js';
import { config } from '../../../config.js';

export default {
  name: 'event',
  description: 'Affiche les invitations d\'événement d\'un membre',
  data: new SlashCommandBuilder()
    .setName('event')
    .setDescription('Affiche les invitations d\'événement')
    .addUserOption(o => o.setName('membre').setDescription('Membre ciblé')),

  async execute(ctx) {
    const isSlash = ctx.isChatInputCommand?.();
    const target = isSlash ? (ctx.options.getUser('membre') || ctx.user) : (ctx.mentions.users.first() || ctx.author);
    const row = db.prepare('SELECT event FROM invites WHERE guild_id = ? AND user_id = ?').get(ctx.guild.id, target.id) || { event: 0 };

    const embed = new EmbedBuilder()
      .setColor(config.colors.primary)
      .setTitle(`🎉 Événements de ${target.username}`)
      .setDescription(`Total : **${row.event}** invitation(s) d'événement.`);

    isSlash ? ctx.reply({ embeds: [embed] }) : ctx.reply({ embeds: [embed] });
  },
};
