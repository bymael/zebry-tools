import { SlashCommandBuilder, EmbedBuilder } from 'discord.js';
import db from '../../../database/db.js';
import { config } from '../../../config.js';
import { parseTime } from '../../../utils/time.js';

export default {
  name: 'inactif',
  description: 'Affiche les membres inactifs',
  data: new SlashCommandBuilder()
    .setName('inactif')
    .setDescription('Affiche les membres inactifs')
    .addStringOption(o => o.setName('temps').setDescription('Ex: 7d').setRequired(true)),

  async execute(ctx, args = []) {
    const isSlash = ctx.isChatInputCommand?.();
    const str = isSlash ? ctx.options.getString('temps') : args[0];
    const ms = parseTime(str);
    if (!ms) return;
    const cutoff = Date.now() - ms;
    const rows = db.prepare('SELECT * FROM users WHERE guild_id = ? AND last_message_at < ? AND last_message_at > 0 ORDER BY last_message_at ASC LIMIT 20')
      .all(ctx.guild.id, cutoff);
    const text = rows.map(r => `• <@${r.user_id}> — <t:${Math.floor(r.last_message_at / 1000)}:R>`).join('\n') || 'Aucun.';
    const embed = new EmbedBuilder().setColor(config.colors.warning).setTitle(`😴 Inactifs depuis ${str}`).setDescription(text);
    isSlash ? ctx.reply({ embeds: [embed] }) : ctx.reply({ embeds: [embed] });
  },
};