import { SlashCommandBuilder } from 'discord.js';
import db from '../../../database/db.js';
import { successEmbed, errorEmbed } from '../../../utils/embeds.js';
import { parseTime } from '../../../utils/time.js';

export default {
  name: 'cooldown',
  description: 'Définit le cooldown XP entre messages',
  data: new SlashCommandBuilder()
    .setName('cooldown')
    .setDescription('Définit le cooldown XP entre messages')
    .addStringOption(o => o.setName('temps').setDescription('Ex: 60s, 1m').setRequired(true)),

  async execute(ctx, args = []) {
    const isSlash = ctx.isChatInputCommand?.();
    const str = isSlash ? ctx.options.getString('temps') : args[0];
    const ms = parseTime(str);
    if (!ms) return this.reply(ctx, errorEmbed('Format invalide (ex: 60s, 1m).'));
    db.prepare('UPDATE guilds SET level_cooldown = ? WHERE id = ?').run(Math.floor(ms / 1000), ctx.guild.id);
    this.reply(ctx, successEmbed(`Cooldown défini sur ${Math.floor(ms / 1000)}s.`));
  },

  async reply(ctx, data) {
    ctx.isChatInputCommand?.() ? ctx.reply({ embeds: [data] }) : ctx.reply({ embeds: [data] });
  },
};