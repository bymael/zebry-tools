import { SlashCommandBuilder } from 'discord.js';
import db, { getUser } from '../../../database/db.js';
import { successEmbed } from '../../../utils/embeds.js';
import { isAdmin } from '../../../utils/permissions.js';

export default {
  name: 'manageinvite',
  description: 'Gère manuellement les invitations',
  data: new SlashCommandBuilder()
    .setName('manageinvite')
    .setDescription('Gère manuellement les invitations')
    .addSubcommand(s => s.setName('add').setDescription('Ajoute des invites bonus')
      .addIntegerOption(o => o.setName('nombre').setDescription('Nombre').setRequired(true))
      .addUserOption(o => o.setName('membre').setDescription('Membre')))
    .addSubcommand(s => s.setName('del').setDescription('Retire des invites bonus')
      .addIntegerOption(o => o.setName('nombre').setDescription('Nombre').setRequired(true))
      .addUserOption(o => o.setName('membre').setDescription('Membre')))
    .addSubcommand(s => s.setName('reset').setDescription('Reset les invites d\'un membre')
      .addUserOption(o => o.setName('membre').setDescription('Membre').setRequired(true)))
    .addSubcommand(s => s.setName('resetall').setDescription('Reset toutes les invites')),

  async execute(ctx, args = []) {
    const isSlash = ctx.isChatInputCommand?.();
    if (!isAdmin(ctx.member)) return;
    const sub = isSlash ? ctx.options.getSubcommand() : args[0];
    const guildId = ctx.guild.id;
    const reply = (e) => isSlash ? ctx.reply({ embeds: [e] }) : ctx.reply({ embeds: [e] });

    if (sub === 'add' || sub === 'del') {
      const n = isSlash ? ctx.options.getInteger('nombre') : parseInt(args[1]);
      const target = isSlash ? (ctx.options.getUser('membre') || ctx.user) : (ctx.mentions.users.first() || ctx.author);
      const cur = db.prepare('SELECT bonus FROM invites WHERE guild_id = ? AND user_id = ?').get(guildId, target.id)?.bonus ?? 0;
      const newVal = Math.max(0, cur + (sub === 'add' ? n : -n));
      db.prepare('INSERT INTO invites (guild_id, user_id, bonus) VALUES (?, ?, ?) ON CONFLICT(guild_id, user_id) DO UPDATE SET bonus = ?')
        .run(guildId, target.id, newVal, newVal);
      return reply(successEmbed(`${sub === 'add' ? 'Ajouté' : 'Retiré'} ${n} invites bonus à ${target.username}.`));
    }
    if (sub === 'reset') {
      const target = isSlash ? ctx.options.getUser('membre') : ctx.mentions.users.first();
      db.prepare('DELETE FROM invites WHERE guild_id = ? AND user_id = ?').run(guildId, target.id);
      return reply(successEmbed(`Invites de ${target.username} reset.`));
    }
    if (sub === 'resetall') {
      db.prepare('DELETE FROM invites WHERE guild_id = ?').run(guildId);
      return reply(successEmbed('Toutes les invites reset.'));
    }
  },
};