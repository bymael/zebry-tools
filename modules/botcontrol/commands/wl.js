import { SlashCommandBuilder, EmbedBuilder } from 'discord.js';
import db from '../../../database/db.js';
import { successEmbed } from '../../../utils/embeds.js';
import { isOwner } from '../../../utils/permissions.js';

export default {
  name: 'wl',
  description: 'Gère la whitelist',
  data: new SlashCommandBuilder()
    .setName('wl')
    .setDescription('Gère la whitelist')
    .addSubcommand(s => s.setName('add').setDescription('Ajoute un serveur')
      .addStringOption(o => o.setName('id').setDescription('ID du serveur').setRequired(true)))
    .addSubcommand(s => s.setName('del').setDescription('Supprime un serveur')
      .addStringOption(o => o.setName('id').setDescription('ID du serveur').setRequired(true)))
    .addSubcommand(s => s.setName('show').setDescription('Affiche la whitelist'))
    .addSubcommand(s => s.setName('clear').setDescription('Vide la whitelist')),
  async execute(ctx, args = []) {
    const isSlash = ctx.isChatInputCommand?.();
    if (!isOwner(ctx.user?.id || ctx.author.id)) return;
    const sub = isSlash ? ctx.options.getSubcommand() : args[0];
    const reply = (e) => isSlash ? ctx.reply({ embeds: [e] }) : ctx.reply({ embeds: [e] });
    if (sub === 'add') {
      const id = isSlash ? ctx.options.getString('id') : args[1];
      db.prepare('INSERT OR IGNORE INTO whitelist (guild_id) VALUES (?)').run(id);
      return reply(successEmbed(`Serveur ${id} ajouté.`));
    }
    if (sub === 'del') {
      const id = isSlash ? ctx.options.getString('id') : args[1];
      db.prepare('DELETE FROM whitelist WHERE guild_id = ?').run(id);
      return reply(successEmbed(`Serveur ${id} retiré.`));
    }
    if (sub === 'show') {
      const rows = db.prepare('SELECT * FROM whitelist').all();
      const text = rows.map(r => `• ${r.guild_id}`).join('\n') || 'Aucun.';
      return reply(new EmbedBuilder().setColor(0x8B5CF6).setTitle('Whitelist').setDescription(text));
    }
    if (sub === 'clear') {
      db.prepare('DELETE FROM whitelist').run();
      return reply(successEmbed('Whitelist vidée.'));
    }
  },
};