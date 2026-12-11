import { SlashCommandBuilder, EmbedBuilder } from 'discord.js';
import db from '../../../database/db.js';
import { config } from '../../../config.js';

export default {
  name: 'leaderboard',
  description: 'Affiche un classement',
  data: new SlashCommandBuilder()
    .setName('leaderboard')
    .setDescription('Affiche un classement')
    .addStringOption(o => o.setName('type').setDescription('Type')
      .addChoices(
        { name: 'Level', value: 'level' },
        { name: 'Invites', value: 'invite' },
        { name: 'Réputation', value: 'rep' },
        { name: 'Événements', value: 'event' },
      )),

  async execute(ctx, args = []) {
    const isSlash = ctx.isChatInputCommand?.();
    const type = isSlash ? (ctx.options.getString('type') || 'level') : (args[0] || 'level');
    const guildId = ctx.guild.id;
    let rows;

    if (type === 'level') {
      rows = db.prepare('SELECT * FROM users WHERE guild_id = ? ORDER BY level DESC, xp DESC LIMIT 10').all(guildId);
    } else if (type === 'rep') {
      rows = db.prepare('SELECT * FROM users WHERE guild_id = ? ORDER BY reputation DESC LIMIT 10').all(guildId);
    } else if (type === 'invite') {
      rows = db.prepare('SELECT * FROM invites WHERE guild_id = ? ORDER BY (normal + bonus) DESC LIMIT 10').all(guildId);
    } else {
      rows = db.prepare('SELECT * FROM invites WHERE guild_id = ? ORDER BY event DESC LIMIT 10').all(guildId);
    }

    const lines = rows.map((r, i) => {
      const val = type === 'level' ? `Niv. ${r.level} (${r.xp} XP)`
        : type === 'rep' ? `${r.reputation} pts`
        : type === 'invite' ? `${(r.normal ?? 0) + (r.bonus ?? 0)} invites`
        : `${r.event} events`;
      return `**${i + 1}.** <@${r.user_id}> — ${val}`;
    });

    const embed = new EmbedBuilder()
      .setColor(config.colors.primary)
      .setTitle(`🏆 Classement — ${type}`)
      .setDescription(lines.join('\n') || 'Aucune donnée.');

    isSlash ? ctx.reply({ embeds: [embed] }) : ctx.reply({ embeds: [embed] });
  },
};