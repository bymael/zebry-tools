import { SlashCommandBuilder, EmbedBuilder } from 'discord.js';
import { getGuild } from '../../../database/db.js';
import { config } from '../../../config.js';

export default {
  name: 'settingsinvite',
  description: 'Paramètres du module Invitations',
  data: new SlashCommandBuilder().setName('settingsinvite').setDescription('Paramètres Invitations'),
  async execute(ctx) {
    const isSlash = ctx.isChatInputCommand?.();
    const g = getGuild(ctx.guild.id);
    const embed = new EmbedBuilder()
      .setColor(config.colors.primary)
      .setTitle('⚙️ Paramètres Invitations')
      .addFields(
        { name: 'Salon join', value: g.join_channel ? `<#${g.join_channel}>` : 'Non défini', inline: true },
        { name: 'Salon leave', value: g.leave_channel ? `<#${g.leave_channel}>` : 'Non défini', inline: true },
        { name: 'Fakelimit', value: `${g.fakelimit} jours`, inline: true },
        { name: 'Leavereset invite', value: g.leavereset_invite ? 'on' : 'off', inline: true },
        { name: 'Leavereset event', value: g.leavereset_event ? 'on' : 'off', inline: true },
        { name: 'Leavereset xp', value: g.leavereset_xp ? 'on' : 'off', inline: true },
      );
    isSlash ? ctx.reply({ embeds: [embed] }) : ctx.reply({ embeds: [embed] });
  },
};