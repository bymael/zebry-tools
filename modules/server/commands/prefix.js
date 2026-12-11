import { SlashCommandBuilder } from 'discord.js';
import db from '../../../database/db.js';
import { successEmbed, errorEmbed } from '../../../utils/embeds.js';
import { isAdmin } from '../../../utils/permissions.js';

export default {
  name: 'prefix',
  description: 'Change le préfixe du serveur',
  data: new SlashCommandBuilder()
    .setName('prefix')
    .setDescription('Change le préfixe du serveur')
    .addStringOption(o => o.setName('prefix').setDescription('Nouveau préfixe').setRequired(true)),
  async execute(ctx, args = []) {
    const isSlash = ctx.isChatInputCommand?.();
    if (!isAdmin(ctx.member)) {
      const e = errorEmbed('Administrateur requis.');
      return isSlash ? ctx.reply({ embeds: [e], ephemeral: true }) : ctx.reply({ embeds: [e] });
    }
    const prefix = isSlash ? ctx.options.getString('prefix') : args[0];
    if (!prefix || prefix.length > 5) {
      const e = errorEmbed('Préfixe invalide (1-5 caractères).');
      return isSlash ? ctx.reply({ embeds: [e], ephemeral: true }) : ctx.reply({ embeds: [e] });
    }
    db.prepare('UPDATE guilds SET prefix = ? WHERE id = ?').run(prefix, ctx.guild.id);
    const e = successEmbed(`Préfixe : \`${prefix}\`.`);
    isSlash ? ctx.reply({ embeds: [e] }) : ctx.reply({ embeds: [e] });
  },
};