import { SlashCommandBuilder, EmbedBuilder } from 'discord.js';
import { getGuild } from '../../../database/db.js';
import { config } from '../../../config.js';

export default {
  name: 'settingsglobal',
  description: 'Paramètres globaux du bot',
  data: new SlashCommandBuilder().setName('settingsglobal').setDescription('Paramètres globaux'),
  async execute(ctx) {
    const isSlash = ctx.isChatInputCommand?.();
    const g = getGuild(ctx.guild.id);
    const embed = new EmbedBuilder()
      .setColor(config.colors.primary)
      .setTitle('⚙️ Paramètres globaux')
      .addFields(
        { name: 'Préfixe', value: g.prefix, inline: true },
        { name: 'Mode', value: g.mode, inline: true },
        { name: 'Thème', value: g.theme, inline: true },
      );
    isSlash ? ctx.reply({ embeds: [embed] }) : ctx.reply({ embeds: [embed] });
  },
};