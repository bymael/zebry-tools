import { SlashCommandBuilder, EmbedBuilder } from 'discord.js';
import db from '../../../database/db.js';
import { successEmbed, errorEmbed } from '../../../utils/embeds.js';
import { isAdmin } from '../../../utils/permissions.js';

export default {
  name: 'compteur',
  description: 'Gère les salons compteurs',
  data: new SlashCommandBuilder()
    .setName('compteur')
    .setDescription('Gère les salons compteurs')
    .addSubcommand(s => s.setName('add').setDescription('Ajoute un compteur')
      .addChannelOption(o => o.setName('salon').setDescription('Salon vocal').setRequired(true))
      .addStringOption(o => o.setName('type').setDescription('Type').setRequired(true)
        .addChoices(
          { name: 'Membres', value: 'members' },
          { name: 'Bots', value: 'bots' },
          { name: 'Salons', value: 'channels' },
          { name: 'Rôles', value: 'roles' },
          { name: 'Boosts', value: 'boosts' },
          { name: 'En ligne', value: 'online' },
        )))
    .addSubcommand(s => s.setName('del').setDescription('Supprime un compteur')
      .addChannelOption(o => o.setName('salon').setDescription('Salon').setRequired(true)))
    .addSubcommand(s => s.setName('list').setDescription('Liste les compteurs')),

  async execute(ctx, args = []) {
    const isSlash = ctx.isChatInputCommand?.();
    if (!isAdmin(ctx.member)) return;
    const sub = isSlash ? ctx.options.getSubcommand() : args[0];
    const guildId = ctx.guild.id;
    const reply = (e) => isSlash ? ctx.reply({ embeds: [e] }) : ctx.reply({ embeds: [e] });

    if (sub === 'add') {
      const ch = isSlash ? ctx.options.getChannel('salon') : ctx.mentions.channels.first();
      const type = isSlash ? ctx.options.getString('type') : args[2];
      db.prepare('INSERT OR REPLACE INTO counters (guild_id, channel_id, type, base_name) VALUES (?, ?, ?, ?)')
        .run(guildId, ch.id, type, ch.name.split(':')[0].trim());
      return reply(successEmbed(`Compteur ${type} ajouté sur <#${ch.id}>.`));
    }
    if (sub === 'del') {
      const ch = isSlash ? ctx.options.getChannel('salon') : ctx.mentions.channels.first();
      db.prepare('DELETE FROM counters WHERE guild_id = ? AND channel_id = ?').run(guildId, ch.id);
      return reply(successEmbed('Compteur supprimé.'));
    }
    if (sub === 'list') {
      const rows = db.prepare('SELECT * FROM counters WHERE guild_id = ?').all(guildId);
      const text = rows.map(r => `• <#${r.channel_id}> — ${r.type}`).join('\n') || 'Aucun.';
      return reply(new EmbedBuilder().setColor(0x8B5CF6).setTitle('Compteurs').setDescription(text));
    }
  },
};