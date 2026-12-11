import { SlashCommandBuilder } from 'discord.js';
import db from '../../../database/db.js';
import { successEmbed } from '../../../utils/embeds.js';
import { isAdmin } from '../../../utils/permissions.js';

export default {
  name: 'public',
  description: 'Autorise ou interdit les commandes publiques',
  data: new SlashCommandBuilder()
    .setName('public')
    .setDescription('Autorise ou interdit les commandes publiques')
    .addSubcommand(s => s.setName('allow').setDescription('Autorise')
      .addChannelOption(o => o.setName('salon').setDescription('Salon')))
    .addSubcommand(s => s.setName('deny').setDescription('Interdit')
      .addChannelOption(o => o.setName('salon').setDescription('Salon'))),
  async execute(ctx, args = []) {
    const isSlash = ctx.isChatInputCommand?.();
    if (!isAdmin(ctx.member)) return;
    const sub = isSlash ? ctx.options.getSubcommand() : args[0];
    const ch = isSlash ? (ctx.options.getChannel('salon') || ctx.channel) : (ctx.mentions.channels.first() || ctx.channel);
    db.prepare('INSERT OR REPLACE INTO public_commands (guild_id, channel_id, allowed) VALUES (?, ?, ?)')
      .run(ctx.guild.id, ch.id, sub === 'allow' ? 1 : 0);
    const e = successEmbed(`Commandes publiques ${sub === 'allow' ? 'autorisées' : 'interdites'} dans <#${ch.id}>.`);
    isSlash ? ctx.reply({ embeds: [e] }) : ctx.reply({ embeds: [e] });
  },
};