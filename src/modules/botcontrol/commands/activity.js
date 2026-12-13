import { SlashCommandBuilder } from 'discord.js';
import { successEmbed } from '../../../utils/embeds.js';
import { isOwner } from '../../../utils/permissions.js';

const TYPES = {
  playto: 0, stream: 1, listen: 2, watch: 3, compet: 5
};

export default {
  name: 'activity',
  description: 'Change l\'activité du bot',
  data: new SlashCommandBuilder()
    .setName('activity')
    .setDescription('Change l\'activité du bot')
    .addStringOption(o => o.setName('type').setDescription('Type').setRequired(true)
      .addChoices(
        { name: 'Joue à', value: 'playto' },
        { name: 'Stream', value: 'stream' },
        { name: 'Écoute', value: 'listen' },
        { name: 'Regarde', value: 'watch' },
        { name: 'Compétition', value: 'compet' }
      ))
    .addStringOption(o => o.setName('texte').setDescription('Texte').setRequired(true)),

  async execute(ctx, args = [], client) {
    const isSlash = ctx.isChatInputCommand?.();
    if (!isOwner(ctx.user?.id || ctx.author.id)) return;
    
    const type = isSlash ? ctx.options.getString('type') : args[0];
    const text = isSlash ? ctx.options.getString('texte') : args.slice(1).join(' ');
    
    client.user.setActivity(text, { type: TYPES[type] });
    const e = successEmbed(`Activité : ${type} — ${text}.`);
    isSlash ? ctx.reply({ embeds: [e] }) : ctx.reply({ embeds: [e] });
  },
};
