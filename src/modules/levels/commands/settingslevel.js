import { SlashCommandBuilder, EmbedBuilder } from 'discord.js';
import { getGuild } from '../../../database/db.js';
import { config } from '../../../config.js';

export default {
  name: 'settingslevel',
  description: 'Affiche les paramètres du module Levels',
  data: new SlashCommandBuilder().setName('settingslevel').setDescription('Paramètres Levels'),
  async execute(ctx) {
    const isSlash = ctx.isChatInputCommand?.();
    const g = getGuild(ctx.guild.id);
    const embed = new EmbedBuilder()
      .setColor(config.colors.primary)
      .setTitle('⚙️ Paramètres Levels')
      .addFields(
        { name: 'Cooldown', value: `${g.level_cooldown}s`, inline: true },
        { name: 'Cumul rôles', value: g.role_level_cumul ? 'on' : 'off', inline: true },
        { name: 'Messages de niveau', value: g.lvlmessage_enabled ? `on → <#${g.lvlmessage_channel}>` : 'off', inline: true },
      );
    isSlash ? ctx.reply({ embeds: [embed] }) : ctx.reply({ embeds: [embed] });
  },
};