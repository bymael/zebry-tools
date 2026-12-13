import { SlashCommandBuilder } from 'discord.js';
import db from '../../../database/db.js';
import { successEmbed } from '../../../utils/embeds.js';
import { isAdmin } from '../../../utils/permissions.js';

export default {
  name: 'profilput',
  description: 'Modifie un champ de profil d\'un membre',
  data: new SlashCommandBuilder()
    .setName('profilput')
    .setDescription('Modifie un champ de profil d\'un membre')
    .addUserOption(o => o.setName('membre').setDescription('Membre').setRequired(true))
    .addStringOption(o => o.setName('champ').setDescription('Champ').setRequired(true))
    .addStringOption(o => o.setName('valeur').setDescription('Valeur').setRequired(true)),
  async execute(ctx, args = []) {
    const isSlash = ctx.isChatInputCommand?.();
    if (!isAdmin(ctx.member)) return;
    const target = isSlash ? ctx.options.getUser('membre') : ctx.mentions.users.first();
    const field = isSlash ? ctx.options.getString('champ') : args[1];
    const value = isSlash ? ctx.options.getString('valeur') : args.slice(2).join(' ');
    db.prepare('INSERT OR REPLACE INTO profiles (guild_id, user_id, field, value) VALUES (?, ?, ?, ?)')
      .run(ctx.guild.id, target.id, field, value);
    const e = successEmbed(`Champ **${field}** de ${target.username} défini sur \`${value}\`.`);
    isSlash ? ctx.reply({ embeds: [e] }) : ctx.reply({ embeds: [e] });
  },
};