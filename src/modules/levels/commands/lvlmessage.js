import { SlashCommandBuilder } from 'discord.js';
import db from '../../../database/db.js';
import { successEmbed } from '../../../utils/embeds.js';

export default {
  name: 'lvlmessage',
  description: 'Configure les messages de niveau',
  data: new SlashCommandBuilder()
    .setName('lvlmessage')
    .setDescription('Configure les messages de niveau')
    .addSubcommand(s => s.setName('on').setDescription('Active')
      .addChannelOption(o => o.setName('salon').setDescription('Salon').setRequired(true)))
    .addSubcommand(s => s.setName('off').setDescription('Désactive'))
    .addSubcommand(s => s.setName('set').setDescription('Définit le message')
      .addStringOption(o => o.setName('message').setDescription('{user} {level}').setRequired(true))),

  async execute(ctx, args = []) {
    const isSlash = ctx.isChatInputCommand?.();
    const sub = isSlash ? ctx.options.getSubcommand() : args[0];
    const guildId = ctx.guild.id;
    const reply = (e) => isSlash ? ctx.reply({ embeds: [e] }) : ctx.reply({ embeds: [e] });

    if (sub === 'on') {
      const ch = isSlash ? ctx.options.getChannel('salon') : ctx.mentions.channels.first();
      db.prepare('UPDATE guilds SET lvlmessage_enabled = 1, lvlmessage_channel = ? WHERE id = ?').run(ch.id, guildId);
      return reply(successEmbed(`Messages activés dans <#${ch.id}>.`));
    }
    if (sub === 'off') {
      db.prepare('UPDATE guilds SET lvlmessage_enabled = 0 WHERE id = ?').run(guildId);
      return reply(successEmbed('Messages désactivés.'));
    }
    if (sub === 'set') {
      const msg = isSlash ? ctx.options.getString('message') : args.slice(1).join(' ');
      db.prepare('UPDATE guilds SET lvlmessage_message = ? WHERE id = ?').run(msg, guildId);
      return reply(successEmbed('Message défini.'));
    }
  },
};