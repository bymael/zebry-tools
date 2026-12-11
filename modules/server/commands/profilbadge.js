import { SlashCommandBuilder } from 'discord.js';
import db from '../../../database/db.js';
import { successEmbed } from '../../../utils/embeds.js';
import { isAdmin } from '../../../utils/permissions.js';

export default {
  name: 'profilbadge',
  description: 'Ajoute ou retire un badge à un membre',
  data: new SlashCommandBuilder()
    .setName('profilbadge')
    .setDescription('Ajoute ou retire un badge')
    .addUserOption(o => o.setName('cible').setDescription('Membre').setRequired(true))
    .addStringOption(o => o.setName('emoji').setDescription('Emoji').setRequired(true)),
  async execute(ctx, args = []) {
    const isSlash = ctx.isChatInputCommand?.();
    if (!isAdmin(ctx.member)) return;
    const target = isSlash ? ctx.options.getUser('cible') : ctx.mentions.users.first();
    const emoji = isSlash ? ctx.options.getString('emoji') : args[1];
    db.prepare('INSERT OR REPLACE INTO profiles (guild_id, user_id, field, value) VALUES (?, ?, ?, ?)')
      .run(ctx.guild.id, target.id, 'badge', emoji);
    const e = successEmbed(`Badge ${emoji} ajouté à ${target.username}.`);
    isSlash ? ctx.reply({ embeds: [e] }) : ctx.reply({ embeds: [e] });
  },
};