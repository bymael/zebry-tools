import { SlashCommandBuilder } from 'discord.js';
import db from '../../../database/db.js';
import { successEmbed } from '../../../utils/embeds.js';

export default {
  name: 'leavereset',
  description: 'Définit si un membre perd ses données en quittant',
  data: new SlashCommandBuilder()
    .setName('leavereset')
    .setDescription('Définit si un membre perd ses données en quittant')
    .addSubcommand(s => s.setName('invite').setDescription('Perd les invites')
      .addStringOption(o => o.setName('etat').setDescription('on/off').setRequired(true)
        .addChoices({ name: 'on', value: 'on' }, { name: 'off', value: 'off' })))
    .addSubcommand(s => s.setName('event').setDescription('Perd les events')
      .addStringOption(o => o.setName('etat').setDescription('on/off').setRequired(true)
        .addChoices({ name: 'on', value: 'on' }, { name: 'off', value: 'off' })))
    .addSubcommand(s => s.setName('xp').setDescription('Perd l\'XP')
      .addStringOption(o => o.setName('etat').setDescription('on/off').setRequired(true)
        .addChoices({ name: 'on', value: 'on' }, { name: 'off', value: 'off' }))),

  async execute(ctx, args = []) {
    const isSlash = ctx.isChatInputCommand?.();
    const sub = isSlash ? ctx.options.getSubcommand() : args[0];
    const etat = isSlash ? ctx.options.getString('etat') : args[1];
    const guildId = ctx.guild.id;
    const col = sub === 'invite' ? 'leavereset_invite' : sub === 'event' ? 'leavereset_event' : 'leavereset_xp';
    db.prepare(`UPDATE guilds SET ${col} = ? WHERE id = ?`).run(etat === 'on' ? 1 : 0, guildId);
    isSlash ? ctx.reply({ embeds: [successEmbed(`Leavereset ${sub} : ${etat}.`)] }) : ctx.reply({ embeds: [successEmbed(`Leavereset ${sub} : ${etat}.`)] });
  },
};