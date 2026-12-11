import { SlashCommandBuilder, EmbedBuilder } from 'discord.js';
import db from '../../../database/db.js';
import { config } from '../../../config.js';

export default {
  name: 'statembed',
  description: 'Génère un embed de statistiques',
  data: new SlashCommandBuilder().setName('statembed').setDescription('Embed de statistiques'),
  async execute(ctx) {
    const isSlash = ctx.isChatInputCommand?.();
    const guildId = ctx.guild.id;
    const members = ctx.guild.memberCount;
    const bots = ctx.guild.members.cache.filter(m => m.user.bot).size;
    const active = db.prepare('SELECT COUNT(*) as c FROM users WHERE guild_id = ? AND last_message_at > ?')
      .get(guildId, Date.now() - 7 * 86400000).c;

    const embed = new EmbedBuilder()
      .setColor(config.colors.primary)
      .setTitle(`📊 ${ctx.guild.name}`)
      .setThumbnail(ctx.guild.iconURL())
      .addFields(
        { name: '👥 Membres', value: `${members}`, inline: true },
        { name: '🤖 Bots', value: `${bots}`, inline: true },
        { name: '🟢 Actifs (7j)', value: `${active}`, inline: true },
        { name: '💬 Salons', value: `${ctx.guild.channels.cache.size}`, inline: true },
        { name: '🎭 Rôles', value: `${ctx.guild.roles.cache.size}`, inline: true },
        { name: '🚀 Boosts', value: `${ctx.guild.premiumSubscriptionCount || 0}`, inline: true },
      );
    isSlash ? ctx.reply({ embeds: [embed] }) : ctx.reply({ embeds: [embed] });
  },
};