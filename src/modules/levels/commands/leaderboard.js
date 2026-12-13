import { SlashCommandBuilder, EmbedBuilder } from 'discord.js';
import db from '../../../database/db.js';
import { config } from '../../../config.js';

export default {
  name: 'leaderboard_invite',
  description: 'Classements des invitations',
  data: new SlashCommandBuilder()
    .setName('leaderboard_invite')
    .setDescription('Classements des invitations')
    .addStringOption(o => o.setName('type').setDescription('Type de classement')
      .addChoices(
        { name: 'Invitations', value: 'invite' },
        { name: 'Événements', value: 'event' }
      )),

  async execute(ctx, args = []) {
    const isSlash = ctx.isChatInputCommand?.();
    const type = isSlash ? (ctx.options.getString('type') || 'invite') : (args[0] || 'invite');
    const guildId = ctx.guild.id;

    let rows;
    if (type === 'invite') {
      rows = db.prepare('SELECT user_id, (normal + bonus) as total FROM invites WHERE guild_id = ? ORDER BY total DESC LIMIT 10').all(guildId);
    } else {
      rows = db.prepare('SELECT user_id, event as total FROM invites WHERE guild_id = ? ORDER BY total DESC LIMIT 10').all(guildId);
    }

    const lines = rows.map((r, i) => `**${i + 1}.** <@${r.user_id}> — ${r.total} ${type === 'invite' ? 'invites' : 'events'}`);
    
    const embed = new EmbedBuilder()
      .setColor(config.colors.primary)
      .setTitle(`🏆 Classement — ${type === 'invite' ? 'Invitations' : 'Événements'}`)
      .setDescription(lines.join('\n') || 'Aucune donnée.');

    isSlash ? ctx.reply({ embeds: [embed] }) : ctx.reply({ embeds: [embed] });
  },
};
