import { SlashCommandBuilder } from 'discord.js';
import db from '../../../database/db.js';
import { successEmbed } from '../../../utils/embeds.js';
import { isAdmin } from '../../../utils/permissions.js';

export default {
  name: 'manageevent',
  description: 'Gère manuellement les events',
  data: new SlashCommandBuilder()
    .setName('manageevent')
    .setDescription('Gère manuellement les events')
    .addSubcommand(s => s.setName('add').setDescription('Ajoute des events')
      .addIntegerOption(o => o.setName('nombre').setDescription('Nombre').setRequired(true))
      .addUserOption(o => o.setName('membre').setDescription('Membre')))
    .addSubcommand(s => s.setName('del').setDescription('Retire des events')
      .addIntegerOption(o => o.setName('nombre').setDescription('Nombre').setRequired(true))
      .addUserOption(o => o.setName('membre').setDescription('Membre')))
    .addSubcommand(s => s.setName('reset').setDescription('Reset les events d\'un membre')
      .addUserOption(o => o.setName('membre').setDescription('Membre').setRequired(true)))
    .addSubcommand(s => s.setName('resetall').setDescription('Reset tous les events')),

  async execute(ctx, args = []) {
    const isSlash = ctx.isChatInputCommand?.();
    if (!isAdmin(ctx.member)) return;
    const sub = isSlash ? ctx.options.getSubcommand() : args[0];
    const guildId = ctx.guild.id;
    const reply = (e) => isSlash ? ctx.reply({ embeds: [e] }) : ctx.reply({ embeds: [e] });

    if (sub === 'add' || sub === 'del') {
      const n = isSlash ? ctx.options.getInteger('nombre') : parseInt(args[1]);
      const target = isSlash ? (ctx.options.getUser('membre') || ctx.user) : (ctx.mentions.users.first() || ctx.author);
      const cur = db.prepare('SELECT event FROM invites WHERE guild_id = ? AND user_id = ?').get(guildId, target.id)?.event ?? 0;
      const newVal = Math.max(0, cur + (sub === 'add' ? n : -n));
      db.prepare('INSERT INTO invites (guild_id, user_id, event) VALUES (?, ?, ?) ON CONFLICT(guild_id, user_id) DO UPDATE SET event = ?')
        .run(guildId, target.id, newVal, newVal);
      return reply(successEmbed(`${sub === 'add' ? 'Ajouté' : 'Retiré'} ${n} events à ${target.username}.`));
    }
    if (sub === 'reset') {
      const target = isSlash ? ctx.options.getUser('membre') : ctx.mentions.users.first();
      db.prepare('UPDATE invites SET event = 0 WHERE guild_id = ? AND user_id = ?').run(guildId, target.id);
      return reply(successEmbed(`Events de ${target.username} reset.`));
    }
    if (sub === 'resetall') {
      db.prepare('UPDATE invites SET event = 0 WHERE guild_id = ?').run(guildId);
      return reply(successEmbed('Tous les events reset.'));
    }
  },
};