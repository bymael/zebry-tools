import { SlashCommandBuilder, EmbedBuilder } from 'discord.js';
import db from '../../../database/db.js';
import { successEmbed } from '../../../utils/embeds.js';
import { isOwner } from '../../../utils/permissions.js';

export default {
  name: 'owner',
  description: 'Gère les owners du bot',
  data: new SlashCommandBuilder()
    .setName('owner')
    .setDescription('Gère les owners du bot')
    .addUserOption(o => o.setName('membre').setDescription('Membre à ajouter')),
  async execute(ctx, args = []) {
    const isSlash = ctx.isChatInputCommand?.();
    if (!isOwner(ctx.user?.id || ctx.author.id)) return;
    const target = isSlash ? ctx.options.getUser('membre') : ctx.mentions.users.first();
    if (target) {
      db.prepare('INSERT OR IGNORE INTO owners (user_id, added_at) VALUES (?, ?)').run(target.id, Date.now());
      const e = successEmbed(`${target.username} est maintenant owner.`);
      return isSlash ? ctx.reply({ embeds: [e] }) : ctx.reply({ embeds: [e] });
    }
    const rows = db.prepare('SELECT * FROM owners').all();
    const text = rows.map(r => `• <@${r.user_id}>`).join('\n') || 'Aucun.';
    const embed = new EmbedBuilder().setColor(0x8B5CF6).setTitle('Owners').setDescription(text);
    isSlash ? ctx.reply({ embeds: [embed] }) : ctx.reply({ embeds: [embed] });
  },
};