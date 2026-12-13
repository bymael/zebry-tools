import { SlashCommandBuilder, EmbedBuilder } from 'discord.js';
import db from '../../../database/db.js';
import { successEmbed, errorEmbed } from '../../../utils/embeds.js';
import { isAdmin } from '../../../utils/permissions.js';

export default {
  name: 'customcommand',
  description: 'Renomme ou crée des alias de commandes pour ce serveur',
  data: new SlashCommandBuilder()
    .setName('customcommand')
    .setDescription('Renomme ou crée des alias de commandes')
    .addSubcommand(s => s
      .setName('add')
      .setDescription('Crée un alias vers une commande existante')
      .addStringOption(o => o.setName('alias').setDescription('Nom de l\'alias').setRequired(true))
      .addStringOption(o => o.setName('commande').setDescription('Commande originale').setRequired(true)))
    .addSubcommand(s => s
      .setName('rename')
      .setDescription('Renomme une commande (l\'original reste accessible)')
      .addStringOption(o => o.setName('commande').setDescription('Commande originale').setRequired(true))
      .addStringOption(o => o.setName('nouveau_nom').setDescription('Nouveau nom').setRequired(true)))
    .addSubcommand(s => s
      .setName('del')
      .setDescription('Supprime un alias')
      .addStringOption(o => o.setName('alias').setDescription('Alias à supprimer').setRequired(true)))
    .addSubcommand(s => s
      .setName('list')
      .setDescription('Liste les alias configurés')),

  async execute(ctx, args = [], client) {
    const isSlash = ctx.isChatInputCommand?.();
    if (!isAdmin(ctx.member)) {
      const e = errorEmbed('Administrateur requis.');
      return isSlash ? ctx.reply({ embeds: [e], ephemeral: true }) : ctx.reply({ embeds: [e] });
    }

    const sub = isSlash ? ctx.options.getSubcommand() : (args[0] || '');
    const guildId = ctx.guild.id;
    const reply = (data) => isSlash ? ctx.reply(data) : ctx.reply(data);

    // ─── add ───
    if (sub === 'add' || sub === 'rename') {
      const isRename = sub === 'rename';
      const alias = (isSlash
        ? (isRename ? ctx.options.getString('nouveau_nom') : ctx.options.getString('alias'))
        : (isRename ? args[2] : args[1]) || ''
      ).toLowerCase().trim();
      const original = (isSlash
        ? ctx.options.getString('commande')
        : args[isRename ? 1 : 2] || ''
      ).toLowerCase().trim();

      if (!alias || !original) {
        return reply({ embeds: [errorEmbed('Arguments manquants.')] });
      }

      if (!/^[a-z0-9_-]{1,32}$/.test(alias)) {
        return reply({ embeds: [errorEmbed('Alias invalide (lettres minuscules, chiffres, `_` et `-` uniquement, 1-32 caractères).')] });
      }

      // Vérifie que la commande originale existe
      if (!client.commands.has(original)) {
        return reply({ embeds: [errorEmbed(`La commande \`${original}\` n'existe pas.`)] });
      }

      // Vérifie que l'alias n'écrase pas une commande existante
      if (client.commands.has(alias) && alias !== original) {
        return reply({ embeds: [errorEmbed(`L'alias \`${alias}\` entre en conflit avec une commande existante.`)] });
      }

      // Insertion ou mise à jour
      db.prepare(`
        INSERT INTO command_aliases (guild_id, alias, original_name, created_by, created_at)
        VALUES (?, ?, ?, ?, ?)
        ON CONFLICT(guild_id, alias) DO UPDATE SET
          original_name = excluded.original_name,
          created_by = excluded.created_by,
          created_at = excluded.created_at
      `).run(guildId, alias, original, ctx.user?.id || ctx.author.id, Date.now());

      return reply({
        embeds: [successEmbed(
          isRename
            ? `✅ La commande \`${original}\` peut maintenant s'utiliser via \`${alias}\` sur ce serveur.`
            : `✅ Alias \`${alias}\` → \`${original}\` créé.`
        )],
      });
    }

    // ─── del ───
    if (sub === 'del') {
      const alias = (isSlash ? ctx.options.getString('alias') : args[1] || '').toLowerCase().trim();
      if (!alias) return reply({ embeds: [errorEmbed('Alias manquant.')] });

      const result = db.prepare('DELETE FROM command_aliases WHERE guild_id = ? AND alias = ?')
        .run(guildId, alias);
      if (result.changes === 0) {
        return reply({ embeds: [errorEmbed(`L'alias \`${alias}\` n'existe pas sur ce serveur.`)] });
      }
      return reply({ embeds: [successEmbed(`🗑️ Alias \`${alias}\` supprimé.`)] });
    }

    // ─── list ───
    if (sub === 'list') {
      const rows = db.prepare('SELECT * FROM command_aliases WHERE guild_id = ? ORDER BY alias ASC').all(guildId);
      if (!rows.length) {
        return reply({ embeds: [errorEmbed('Aucun alias configuré sur ce serveur.')] });
      }
      const lines = rows.map(r => `• \`${r.alias}\` → \`${r.original_name}\` (par <@${r.created_by}>)`);
      const embed = new EmbedBuilder()
        .setColor('#8B5CF6')
        .setTitle('🔧 Alias de commandes')
        .setDescription(lines.join('\n'))
        .setFooter({ text: `${rows.length} alias configuré(s)` });
      return reply({ embeds: [embed] });
    }

    return reply({ embeds: [errorEmbed('Sous-commande inconnue.')] });
  },
};