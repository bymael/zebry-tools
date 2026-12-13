import { SlashCommandBuilder, EmbedBuilder } from 'discord.js';
import db, { getGuild } from '../../../database/db.js';
import { successEmbed } from '../../../utils/embeds.js';

export default {
  name: 'joinsetup',
  description: 'Configure les messages de join',
  data: new SlashCommandBuilder()
    .setName('joinsetup')
    .setDescription('Configure les messages de join')
    .addSubcommand(s => s.setName('channel').setDescription('Définit le salon')
      .addChannelOption(o => o.setName('salon').setDescription('Salon').setRequired(true)))
    .addSubcommand(s => s.setName('message').setDescription('Définit le message')
      .addStringOption(o => o.setName('message').setDescription('{user} {server} {count}').setRequired(true)))
    .addSubcommand(s => s.setName('embed').setDescription('Active/désactive l\'embed')
      .addStringOption(o => o.setName('etat').setDescription('on/off').setRequired(true)
        .addChoices({ name: 'on', value: 'on' }, { name: 'off', value: 'off' }))),

  async execute(ctx, args = []) {
    const isSlash = ctx.isChatInputCommand?.();
    const sub = isSlash ? ctx.options.getSubcommand() : args[0];
    const guildId = ctx.guild.id;
    const reply = (e) => isSlash ? ctx.reply({ embeds: [e] }) : ctx.reply({ embeds: [e] });

    if (sub === 'channel') {
      const ch = isSlash ? ctx.options.getChannel('salon') : ctx.mentions.channels.first();
      db.prepare('UPDATE guilds SET join_channel = ? WHERE id = ?').run(ch.id, guildId);
      return reply(successEmbed(`Salon de join : <#${ch.id}>.`));
    }
    if (sub === 'message') {
      const msg = isSlash ? ctx.options.getString('message') : args.slice(1).join(' ');
      db.prepare('UPDATE guilds SET join_message = ? WHERE id = ?').run(msg, guildId);
      return reply(successEmbed('Message de join défini.'));
    }
    if (sub === 'embed') {
      const etat = isSlash ? ctx.options.getString('etat') : args[1];
      db.prepare('UPDATE guilds SET join_embed = ? WHERE id = ?').run(etat === 'on' ? 1 : 0, guildId);
      return reply(successEmbed(`Embed de join : ${etat}.`));
    }
  },
};