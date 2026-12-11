import { SlashCommandBuilder, EmbedBuilder } from 'discord.js';
import { getUser, xpForLevel } from '../../../database/db.js';
import { config } from '../../../config.js';

export default {
  name: 'level',
  description: "Affiche le niveau d'un membre",
  data: new SlashCommandBuilder()
    .setName('level')
    .setDescription("Affiche le niveau d'un membre")
    .addUserOption(o => o.setName('membre').setDescription('Membre ciblé')),

  async execute(ctx, args = []) {
    const isSlash = ctx.isChatInputCommand?.();
    const target = isSlash
      ? (ctx.options.getUser('membre') || ctx.user)
      : (ctx.mentions.users.first() || ctx.author);
    const user = getUser(ctx.guild.id, target.id);
    const needed = xpForLevel(user.level);

    const embed = new EmbedBuilder()
      .setColor(config.colors.primary)
      .setTitle(`📊 Niveau de ${target.username}`)
      .addFields(
        { name: 'Niveau', value: `**${user.level}**`, inline: true },
        { name: 'XP', value: `${user.xp} / ${needed}`, inline: true },
        { name: 'Messages', value: `${user.messages}`, inline: true },
        { name: 'Vocal', value: `${Math.floor(user.voice_seconds / 60)} min`, inline: true }
      )
      .setThumbnail(target.displayAvatarURL());

    isSlash ? ctx.reply({ embeds: [embed] }) : ctx.reply({ embeds: [embed] });
  },
};