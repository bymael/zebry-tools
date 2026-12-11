import { SlashCommandBuilder } from 'discord.js';
import db from '../../../database/db.js';
import { successEmbed } from '../../../utils/embeds.js';
import { isAdmin } from '../../../utils/permissions.js';

export default {
  name: 'managerep',
  description: 'Gère la réputation',
  data: new SlashCommandBuilder()
    .setName('managerep')
    .setDescription('Gère la réputation')
    .addSubcommand(s => s.setName('add').setDescription('Ajoute de la réputation')
      .addIntegerOption(o => o.setName('nombre').setDescription('Nombre').setRequired(true))
      .addUserOption(o => o.setName('membre').setDescription('Membre')))
    .addSubcommand(s => s.setName('del').setDescription('Retire de la réputation')
      .addIntegerOption(o => o.setName('nombre').setDescription('Nombre').setRequired(true))
      .addUserOption(o => o.setName('membre').setDescription('Membre'))),
  async execute(ctx, args = []) {
    const isSlash = ctx.isChatInputCommand?.();
    if (!isAdmin(ctx.member)) return;
    const sub = isSlash ? ctx.options.getSubcommand() : args[0];
    const n = isSlash ? ctx.options.getInteger('nombre') : parseInt(args[1]);
    const target = isSlash ? (ctx.options.getUser('membre') || ctx.user) : (ctx.mentions.users.first() || ctx.author);
    const delta = sub === 'add' ? n : -n;
    db.prepare('UPDATE users SET reputation = MAX(0, reputation + ?) WHERE guild_id = ? AND user_id = ?')
      .run(delta, ctx.guild.id, target.id);
    const e = successEmbed(`${sub === 'add' ? 'Ajouté' : 'Retiré'} ${n} réputation à ${target.username}.`);
    isSlash ? ctx.reply({ embeds: [e] }) : ctx.reply({ embeds: [e] });
  },
};