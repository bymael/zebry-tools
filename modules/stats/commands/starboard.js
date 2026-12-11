import { SlashCommandBuilder } from 'discord.js';
import db from '../../../database/db.js';
import { successEmbed } from '../../../utils/embeds.js';

export default {
  name: 'starboard',
  description: 'Configure le starboard',
  data: new SlashCommandBuilder()
    .setName('starboard')
    .setDescription('Configure le starboard')
    .addSubcommand(s => s.setName('channel').setDescription('Définit le salon')
      .addChannelOption(o => o.setName('salon').setDescription('Salon').setRequired(true)))
    .addSubcommand(s => s.setName('threshold').setDescription('Nombre de réactions requis')
      .addIntegerOption(o => o.setName('nombre').setDescription('Nombre').setRequired(true)))
    .addSubcommand(s => s.setName('off').setDescription('Désactive le starboard')),

  async execute(ctx, args = []) {
    const isSlash = ctx.isChatInputCommand?.();
    const sub = isSlash ? ctx.options.getSubcommand() : args[0];
    const guildId = ctx.guild.id;
    const reply = (e) => isSlash ? ctx.reply({ embeds: [e] }) : ctx.reply({ embeds: [e] });

    if (sub === 'channel') {
      const ch = isSlash ? ctx.options.getChannel('salon') : ctx.mentions.channels.first();
      db.prepare('UPDATE guilds SET starboard_channel = ? WHERE id = ?').run(ch.id, guildId);
      return reply(successEmbed(`Starboard : <#${ch.id}>.`));
    }
    if (sub === 'threshold') {
      const n = isSlash ? ctx.options.getInteger('nombre') : parseInt(args[1]);
      db.prepare('UPDATE guilds SET starboard_threshold = ? WHERE id = ?').run(n, guildId);
      return reply(successEmbed(`Seuil : ${n} ⭐.`));
    }
    if (sub === 'off') {
      db.prepare('UPDATE guilds SET starboard_channel = NULL WHERE id = ?').run(guildId);
      return reply(successEmbed('Starboard désactivé.'));
    }
  },
};