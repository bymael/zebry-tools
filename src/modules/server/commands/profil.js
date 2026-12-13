import { SlashCommandBuilder, EmbedBuilder } from 'discord.js';
import db, { getUser } from '../../../database/db.js';
import { config } from '../../../config.js';

export default {
  name: 'profil',
  description: 'Affiche le profil d\'un membre',
  data: new SlashCommandBuilder()
    .setName('profil')
    .setDescription('Affiche le profil d\'un membre')
    .addUserOption(o => o.setName('membre').setDescription('Membre')),
  async execute(ctx, args = []) {
    const isSlash = ctx.isChatInputCommand?.();
    const target = isSlash ? (ctx.options.getUser('membre') || ctx.user) : (ctx.mentions.users.first() || ctx.author);
    const u = getUser(ctx.guild.id, target.id);
    const fields = db.prepare('SELECT * FROM profiles WHERE guild_id = ? AND user_id = ?').all(ctx.guild.id, target.id);

    const embed = new EmbedBuilder()
      .setColor(config.colors.primary)
      .setTitle(`👤 Profil de ${target.username}`)
      .setThumbnail(target.displayAvatarURL())
      .addFields(
        { name: 'Réputation', value: `${u.reputation}`, inline: true },
        { name: 'Niveau', value: `${u.level}`, inline: true },
        { name: 'Anniversaire', value: u.birthday || 'Non défini', inline: true },
      );

    if (fields.length) {
      embed.addFields(fields.map(f => ({ name: f.field, value: f.value, inline: false })));
    }
    isSlash ? ctx.reply({ embeds: [embed] }) : ctx.reply({ embeds: [embed] });
  },
};