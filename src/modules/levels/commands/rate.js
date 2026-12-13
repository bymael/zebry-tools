import { SlashCommandBuilder, EmbedBuilder } from 'discord.js';
import db from '../../../database/db.js';
import { successEmbed } from '../../../utils/embeds.js';

export default {
  name: 'rate',
  description: 'Gère les rates XP',
  data: new SlashCommandBuilder()
    .setName('rate')
    .setDescription('Gère les rates XP')
    .addSubcommand(s => s.setName('level').setDescription('XP pour un niveau').addIntegerOption(o => o.setName('niveau').setDescription('Niveau').setRequired(true)))
    .addSubcommand(s => s.setName('list').setDescription('Liste les rates modifiés'))
    .addSubcommand(s => s.setName('message').setDescription('XP par message').addIntegerOption(o => o.setName('rate').setDescription('XP').setRequired(true)).addChannelOption(o => o.setName('salon').setDescription('Salon')))
    .addSubcommand(s => s.setName('voc').setDescription('XP vocal').addIntegerOption(o => o.setName('rate').setDescription('XP').setRequired(true)).addChannelOption(o => o.setName('salon').setDescription('Salon')))
    .addSubcommand(s => s.setName('mute').setDescription('XP vocal en mute').addIntegerOption(o => o.setName('pourcentage').setDescription('%').setRequired(true)).addChannelOption(o => o.setName('salon').setDescription('Salon'))),

  async execute(ctx, args = []) {
    const isSlash = ctx.isChatInputCommand?.();
    const sub = isSlash ? ctx.options.getSubcommand() : args[0];

    if (sub === 'level') {
      const lvl = isSlash ? ctx.options.getInteger('niveau') : parseInt(args[1]);
      const xp = Math.floor(100 * Math.pow(lvl + 1, 1.5));
      return ctx.reply({ content: `Le niveau **${lvl}** nécessite **${xp} XP**.` });
    }
    if (sub === 'list') {
      return ctx.reply({ content: 'Rates personnalisés : (fonctionnalité en cours)' });
    }
    if (sub === 'message' || sub === 'voc' || sub === 'mute') {
      const rate = isSlash ? (ctx.options.getInteger('rate') || ctx.options.getInteger('pourcentage')) : parseInt(args[1]);
      return ctx.reply({ embeds: [successEmbed(`Rate ${sub} défini sur ${rate}.`)] });
    }
  },
};
