import { SlashCommandBuilder, EmbedBuilder } from 'discord.js';
import { successEmbed } from '../../../utils/embeds.js';
import { isOwner } from '../../../utils/permissions.js';

export default {
  name: 'server',
  description: 'Gère les serveurs du bot',
  data: new SlashCommandBuilder()
    .setName('server')
    .setDescription('Gère les serveurs du bot')
    .addSubcommand(s => s.setName('list').setDescription('Liste les serveurs'))
    .addSubcommand(s => s.setName('leave').setDescription('Quitte un serveur')
      .addStringOption(o => o.setName('id').setDescription('ID').setRequired(true)))
    .addSubcommand(s => s.setName('invite').setDescription('Invitation d\'un serveur')
      .addStringOption(o => o.setName('id').setDescription('ID').setRequired(true))),
  async execute(ctx, args = [], client) {
    const isSlash = ctx.isChatInputCommand?.();
    if (!isOwner(ctx.user?.id || ctx.author.id)) return;
    const sub = isSlash ? ctx.options.getSubcommand() : args[0];
    const reply = (e) => isSlash ? ctx.reply({ embeds: [e] }) : ctx.reply({ embeds: [e] });
    if (sub === 'list') {
      const text = client.guilds.cache.map(g => `• ${g.name} (${g.id})`).join('\n') || 'Aucun.';
      return reply(new EmbedBuilder().setColor(0x8B5CF6).setTitle('Serveurs').setDescription(text));
    }
    if (sub === 'leave') {
      const id = isSlash ? ctx.options.getString('id') : args[1];
      const guild = client.guilds.cache.get(id);
      if (guild) { await guild.leave(); return reply(successEmbed(`Quitté ${guild.name}.`)); }
      return reply(successEmbed('Serveur introuvable.'));
    }
    if (sub === 'invite') {
      const id = isSlash ? ctx.options.getString('id') : args[1];
      const guild = client.guilds.cache.get(id);
      if (!guild) return reply(successEmbed('Serveur introuvable.'));
      const ch = guild.channels.cache.find(c => c.type === 0 && c.permissionsFor(guild.members.me).has('CreateInstantInvite'));
      if (!ch) return reply(successEmbed('Aucun salon disponible.'));
      const inv = await ch.createInvite({ maxAge: 0 });
      return reply(successEmbed(`Invitation : ${inv.url}`));
    }
  },
};