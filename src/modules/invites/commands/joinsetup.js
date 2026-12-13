import { SlashCommandBuilder } from 'discord.js';
import db, { getGuild } from '../../../database/db.js';
import { successEmbed, errorEmbed } from '../../../utils/embeds.js';
import { isAdmin } from '../../../utils/permissions.js';

export default {
  name: 'joinsetup',
  description: 'Configure les messages de join',
  data: new SlashCommandBuilder()
    .setName('joinsetup')
    .setDescription('Configure les messages de join')
    .addSubcommand(s => s.setName('channel').setDescription('Définit le salon').addChannelOption(o => o.setName('salon').setDescription('Salon').setRequired(true)))
    .addSubcommand(s => s.setName('message').setDescription('Définit le message').addStringOption(o => o.setName('message').setDescription('Texte').setRequired(true)))
    .addSubcommand(s => s.setName('embed').setDescription('Active/désactive l\'embed').addStringOption(o => o.setName('etat').setDescription('on/off').setRequired(true).addChoices({ name: 'on', value: 'on' }, { name: 'off', value: 'off' })))
    .addSubcommand(s => s.setName('test').setDescription('Teste le message de join')),

  async execute(ctx, args = []) {
    const isSlash = ctx.isChatInputCommand?.();
    if (!isAdmin(ctx.member)) return;
    const sub = isSlash ? ctx.options.getSubcommand() : args[0];
    const guildId = ctx.guild.id;

    if (sub === 'channel') {
      const ch = isSlash ? ctx.options.getChannel('salon') : ctx.mentions.channels.first();
      db.prepare('UPDATE guilds SET join_channel = ? WHERE id = ?').run(ch.id, guildId);
      return ctx.reply({ embeds: [successEmbed(`Salon de join : <#${ch.id}>.`)] });
    }
    if (sub === 'message') {
      const msg = isSlash ? ctx.options.getString('message') : args.slice(1).join(' ');
      db.prepare('UPDATE guilds SET join_message = ? WHERE id = ?').run(msg, guildId);
      return ctx.reply({ embeds: [successEmbed('Message de join défini.')] });
    }
    if (sub === 'embed') {
      const etat = isSlash ? ctx.options.getString('etat') : args[1];
      db.prepare('UPDATE guilds SET join_embed = ? WHERE id = ?').run(etat === 'on' ? 1 : 0, guildId);
      return ctx.reply({ embeds: [successEmbed(`Embed de join : ${etat}.`)] });
    }
    if (sub === 'test') {
      // Simule un join
      const settings = getGuild(guildId);
      const ch = ctx.guild.channels.cache.get(settings.join_channel);
      if (!ch) return ctx.reply({ embeds: [errorEmbed('Aucun salon de join défini.')] });
      
      const msg = (settings.join_message || 'Bienvenue {user} !')
        .replace(/{user}/g, `<@${ctx.user?.id || ctx.author.id}>`)
        .replace(/{server}/g, ctx.guild.name)
        .replace(/{count}/g, ctx.guild.memberCount);
      
      await ch.send(msg);
      return ctx.reply({ embeds: [successEmbed('Test envoyé.')] });
    }
  },
};
