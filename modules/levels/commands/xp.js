import { SlashCommandBuilder } from 'discord.js';
import db, { getUser } from '../../../database/db.js';
import { successEmbed, errorEmbed } from '../../../utils/embeds.js';
import { isAdmin } from '../../../utils/permissions.js';

export default {
  name: 'xp',
  description: 'Gère l\'XP des membres',
  data: new SlashCommandBuilder()
    .setName('xp')
    .setDescription('Gère l\'XP des membres')
    .addSubcommand(s => s.setName('add').setDescription('Ajoute de l\'XP')
      .addIntegerOption(o => o.setName('nombre').setDescription('XP').setRequired(true))
      .addUserOption(o => o.setName('membre').setDescription('Membre')))
    .addSubcommand(s => s.setName('remove').setDescription('Retire de l\'XP')
      .addIntegerOption(o => o.setName('nombre').setDescription('XP').setRequired(true))
      .addUserOption(o => o.setName('membre').setDescription('Membre')))
    .addSubcommand(s => s.setName('reset').setDescription('Reset l\'XP d\'un membre')
      .addUserOption(o => o.setName('membre').setDescription('Membre').setRequired(true)))
    .addSubcommand(s => s.setName('resetall').setDescription('Reset l\'XP de tous')),

  async execute(ctx, args = []) {
    const isSlash = ctx.isChatInputCommand?.();
    if (!isAdmin(ctx.member)) {
      const e = errorEmbed('Administrateur requis.');
      return isSlash ? ctx.reply({ embeds: [e], ephemeral: true }) : ctx.reply({ embeds: [e] });
    }
    const sub = isSlash ? ctx.options.getSubcommand() : args[0];
    const guildId = ctx.guild.id;
    const reply = (e) => isSlash ? ctx.reply({ embeds: [e] }) : ctx.reply({ embeds: [e] });

    if (sub === 'add' || sub === 'remove') {
      const n = isSlash ? ctx.options.getInteger('nombre') : parseInt(args[1]);
      const target = isSlash ? (ctx.options.getUser('membre') || ctx.user) : (ctx.mentions.users.first() || ctx.author);
      const user = getUser(guildId, target.id);
      const delta = sub === 'add' ? n : -n;
      const newXp = Math.max(0, user.xp + delta);
      db.prepare('UPDATE users SET xp = ? WHERE guild_id = ? AND user_id = ?').run(newXp, guildId, target.id);
      return reply(successEmbed(`${sub === 'add' ? 'Ajouté' : 'Retiré'} ${n} XP à ${target.username}.`));
    }
    if (sub === 'reset') {
      const target = isSlash ? ctx.options.getUser('membre') : ctx.mentions.users.first();
      db.prepare('UPDATE users SET xp = 0, level = 0 WHERE guild_id = ? AND user_id = ?').run(guildId, target.id);
      return reply(successEmbed(`XP de ${target.username} remis à zéro.`));
    }
    if (sub === 'resetall') {
      db.prepare('UPDATE users SET xp = 0, level = 0 WHERE guild_id = ?').run(guildId);
      return reply(successEmbed('XP de tous les membres remis à zéro.'));
    }
  },
};