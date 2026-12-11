import { SlashCommandBuilder } from 'discord.js';
import db from '../../../database/db.js';
import { successEmbed, errorEmbed } from '../../../utils/embeds.js';

export default {
  name: 'profilset',
  description: 'Modifie un champ de votre profil',
  data: new SlashCommandBuilder()
    .setName('profilset')
    .setDescription('Modifie un champ de votre profil')
    .addStringOption(o => o.setName('champ').setDescription('Champ').setRequired(true))
    .addStringOption(o => o.setName('valeur').setDescription('Valeur').setRequired(true)),
  async execute(ctx, args = []) {
    const isSlash = ctx.isChatInputCommand?.();
    const field = isSlash ? ctx.options.getString('champ') : args[0];
    const value = isSlash ? ctx.options.getString('valeur') : args.slice(1).join(' ');
    if (!field || !value) {
      const e = errorEmbed('Champ et valeur requis.');
      return isSlash ? ctx.reply({ embeds: [e] }) : ctx.reply({ embeds: [e] });
    }
    db.prepare('INSERT OR REPLACE INTO profiles (guild_id, user_id, field, value) VALUES (?, ?, ?, ?)')
      .run(ctx.guild.id, ctx.user?.id || ctx.author.id, field, value);
    const e = successEmbed(`Champ **${field}** défini sur \`${value}\`.`);
    isSlash ? ctx.reply({ embeds: [e] }) : ctx.reply({ embeds: [e] });
  },
};