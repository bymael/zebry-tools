import { logger } from '../logger.js';
import db, { getGuild } from '../database/db.js';
import { resolveCommand } from '../handlers/commandHandler.js';

export default {
  name: 'interactionCreate',

  async execute(interaction, client) {
    // ─── Slash commands ───
    if (interaction.isChatInputCommand()) {
      // Résolution : nom direct OU alias configuré
      let cmd = client.commands.get(interaction.commandName);
      let resolvedName = interaction.commandName;

      if (!cmd && interaction.guildId) {
        const alias = db.prepare('SELECT original_name FROM command_aliases WHERE guild_id = ? AND alias = ?')
          .get(interaction.guildId, interaction.commandName.toLowerCase());
        if (alias) {
          cmd = client.commands.get(alias.original_name);
          resolvedName = alias.original_name;
        }
      }

      if (!cmd) {
        logger.warn(`Commande inconnue : ${interaction.commandName}`);
        return;
      }

      // Vérifie la whitelist
      const wlCount = db.prepare('SELECT COUNT(*) as c FROM whitelist').get().c;
      if (wlCount > 0) {
        const isWl = db.prepare('SELECT 1 FROM whitelist WHERE guild_id = ?').get(interaction.guildId);
        if (!isWl) {
          return interaction.reply({
            content: '❌ Ce serveur n\'est pas autorisé à utiliser Zebry-Tools.',
            ephemeral: true,
          });
        }
      }

      // Vérifie le mode du serveur
      const settings = getGuild(interaction.guildId);
      if (settings.mode === 'text') {
        return interaction.reply({
          content: `❌ Les slash commands sont désactivées. Utilise \`${settings.prefix}${resolvedName}\`.`,
          ephemeral: true,
        });
      }

      logger.command({
        user: interaction.user.tag,
        userId: interaction.user.id,
        guild: interaction.guild?.name ?? 'DM',
        guildId: interaction.guildId ?? 'DM',
        command: resolvedName,
        args: interaction.options?.data?.map(o => ({ name: o.name, value: o.value })) ?? [],
      });

      const startTime = Date.now();
      try {
        await cmd.execute(interaction, [], client);
        logger.debug(`  ⏱️ ${resolvedName} exécutée en ${Date.now() - startTime}ms`);
      } catch (err) {
        logger.commandError({
          command: resolvedName,
          user: interaction.user.tag,
          guild: interaction.guild?.name ?? 'DM',
          err,
        });
        const reply = { content: '❌ Une erreur est survenue.', ephemeral: true };
        try {
          if (interaction.replied || interaction.deferred) await interaction.followUp(reply);
          else await interaction.reply(reply);
        } catch {}
      }
      return;
    }

    // ─── Boutons ───
    if (interaction.isButton()) {
      logger.debug(`Bouton : ${interaction.customId} par ${interaction.user.tag}`);
      try {
        if (interaction.customId === 'help_close') {
          return interaction.update({ components: [] });
        }
      } catch (err) {
        logger.error(`Erreur bouton ${interaction.customId}`, err);
      }
      return;
    }

    // ─── Menus ───
    if (interaction.isStringSelectMenu()) {
      logger.debug(`Menu : ${interaction.customId} par ${interaction.user.tag}`);
      try {
        if (interaction.customId === 'help_module') {
          const module = interaction.values[0];
          const { EmbedBuilder } = await import('discord.js');
          const { config } = await import('../config.js');
          const cmds = [...client.commands.values()].filter(c => c.module === module);
          const embed = new EmbedBuilder()
            .setColor(config.colors.primary)
            .setTitle(`🦓 Zebry-Tools — ${module}`)
            .setDescription(cmds.map(c => `\`${c.name}\` — ${c.description || ''}`).join('\n') || 'Aucune.')
            .setFooter({ text: `${cmds.length} commande(s)` });
          return interaction.update({ embeds: [embed] });
        }
      } catch (err) {
        logger.error(`Erreur menu ${interaction.customId}`, err);
      }
      return;
    }

    // ─── Modals ───
    if (interaction.isModalSubmit()) {
      logger.debug(`Modal : ${interaction.customId} par ${interaction.user.tag}`);
      return;
    }

    // ─── Autocomplete ───
    if (interaction.isAutocomplete()) {
      const cmd = client.commands.get(interaction.commandName);
      if (!cmd?.autocomplete) return;
      try {
        await cmd.autocomplete(interaction, client);
      } catch (err) {
        logger.error(`Erreur autocomplete ${interaction.commandName}`, err);
      }
      return;
    }
  },
};