import { SlashCommandBuilder } from 'discord.js';
import db from '../../../database/db.js';
import { successEmbed } from '../../../utils/embeds.js';
import { isAdmin } from '../../../utils/permissions.js';

export default {
  name: 'safejoin',
  description: 'Ignore les joins/leaves trop rapides (anti-raid)',
  data: new SlashCommandBuilder()
    .setName('safejoin')
    .setDescription('Configure le safejoin')
    .addIntegerOption(o => o
      .setName('secondes')
      .setDescription('Temps minimum entre join et leave (défaut : 30, 0 pour désactiver)')
      .setRequired(false)),

  async execute(ctx, args = []) {
    const isSlash = ctx.isChatInputCommand?.();
    if (!isAdmin(ctx.member)) {
      const e = { color: 0xED4245, description: '❌ Administrateur requis.' };
      return isSlash ? ctx.reply({ embeds: [e], ephemeral: true }) : ctx.reply({ embeds: [e] });
    }

    const seconds = isSlash ? (ctx.options.getInteger('secondes') ?? 30) : (parseInt(args[0]) || 30);
    const guildId = ctx.guild.id;

    db.prepare(`INSERT INTO guilds (id, safejoin_seconds) VALUES (?, ?)
      ON CONFLICT(id) DO UPDATE SET safejoin_seconds = ?`).run(guildId, seconds, seconds);

    const e = successEmbed(
      seconds === 0 ? 'Safejoin désactivé.' : `Safejoin activé : un membre doit rester au moins **${seconds}s** pour être comptabilisé.`
    );
    return isSlash ? ctx.reply({ embeds: [e] }) : ctx.reply({ embeds: [e] });
  },
};