import { SlashCommandBuilder } from 'discord.js';
import db from '../../../database/db.js';
import { successEmbed } from '../../../utils/embeds.js';

export default {
  name: 'bday',
  description: 'Définit votre anniversaire',
  data: new SlashCommandBuilder()
    .setName('bday')
    .setDescription('Définit votre anniversaire')
    .addStringOption(o => o.setName('date').setDescription('Format JJ/MM').setRequired(true)),
  async execute(ctx, args = []) {
    const isSlash = ctx.isChatInputCommand?.();
    const date = isSlash ? ctx.options.getString('date') : args[0];
    if (!/^\d{2}\/\d{2}$/.test(date)) {
      const e = { color: 0xED4245, description: 'Format JJ/MM requis.' };
      return isSlash ? ctx.reply({ embeds: [e] }) : ctx.reply({ embeds: [e] });
    }
    db.prepare('UPDATE users SET birthday = ? WHERE guild_id = ? AND user_id = ?')
      .run(date, ctx.guild.id, ctx.user?.id || ctx.author.id);
    const e = successEmbed(`Anniversaire défini : ${date}.`);
    isSlash ? ctx.reply({ embeds: [e] }) : ctx.reply({ embeds: [e] });
  },
};