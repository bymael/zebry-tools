import { SlashCommandBuilder } from 'discord.js';
import { infoEmbed } from '../../../utils/embeds.js';

export default {
  name: 'ping',
  description: 'Affiche la latence',
  data: new SlashCommandBuilder().setName('ping').setDescription('Latence'),
  async execute(ctx, args, client) {
    const latency = Date.now() - ctx.createdTimestamp;
    const embed = infoEmbed('🏓 Pong !', `Latence : **${latency}ms**\nAPI : **${Math.round(client.ws.ping)}ms**`);
    ctx.isChatInputCommand?.() ? ctx.reply({ embeds: [embed] }) : ctx.reply({ embeds: [embed] });
  },
};