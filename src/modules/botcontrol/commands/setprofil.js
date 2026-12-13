import { SlashCommandBuilder } from 'discord.js';
import { successEmbed } from '../../../utils/embeds.js';
import { isOwner } from '../../../utils/permissions.js';

export default {
  name: 'setprofil',
  description: 'Change nom + pdp + bannière du bot',
  data: new SlashCommandBuilder()
    .setName('setprofil')
    .setDescription('Change le profil du bot')
    .addStringOption(o => o.setName('nom').setDescription('Nom'))
    .addStringOption(o => o.setName('pdp').setDescription('URL de la pdp'))
    .addStringOption(o => o.setName('banner').setDescription('URL de la bannière')),
  async execute(ctx, args = [], client) {
    const isSlash = ctx.isChatInputCommand?.();
    if (!isOwner(ctx.user?.id || ctx.author.id)) return;
    const name = isSlash ? ctx.options.getString('nom') : args[0];
    const pdp = isSlash ? ctx.options.getString('pdp') : args[1];
    const banner = isSlash ? ctx.options.getString('banner') : args[2];
    if (name) await client.user.setUsername(name).catch(() => {});
    if (pdp) await client.user.setAvatar(pdp).catch(() => {});
    if (banner) await client.user.setBanner(banner).catch(() => {});
    const e = successEmbed('Profil mis à jour.');
    isSlash ? ctx.reply({ embeds: [e] }) : ctx.reply({ embeds: [e] });
  },
};