import { SlashCommandBuilder, EmbedBuilder } from 'discord.js';
import db from '../../../database/db.js';
import { config } from '../../../config.js';

export default {
  name: 'poll',
  description: 'Crée un sondage',
  data: new SlashCommandBuilder()
    .setName('poll')
    .setDescription('Crée un sondage')
    .addStringOption(o => o.setName('question').setDescription('Question').setRequired(true))
    .addStringOption(o => o.setName('options').setDescription('Séparées par |').setRequired(true)),

  async execute(ctx, args = []) {
    const isSlash = ctx.isChatInputCommand?.();
    const question = isSlash ? ctx.options.getString('question') : args[0];
    const options = isSlash ? ctx.options.getString('options') : args.slice(1).join(' ');
    const opts = options.split('|').map(o => o.trim());
    if (opts.length < 2) return;
    const desc = opts.map((o, i) => `${i + 1}️⃣ ${o}`).join('\n');
    const embed = new EmbedBuilder().setColor(config.colors.primary).setTitle(`📊 ${question}`).setDescription(desc);
    isSlash ? ctx.reply({ embeds: [embed] }) : ctx.reply({ embeds: [embed] });
  },
};