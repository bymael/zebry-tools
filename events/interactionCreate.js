import { logger } from '../logger.js';
import db, { getGuild } from '../database/db.js';

export default {
  name: 'interactionCreate',

  async execute(interaction, client) {
    // ─────────────────────────────────────────────
    // Slash commands
    // ─────────────────────────────────────────────
    if (interaction.isChatInputCommand()) {
      const cmd = client.commands.get(interaction.commandName);
      if (!cmd) {
        logger.warn(`Commande inconnue : ${interaction.commandName}`);
        return;
      }

      // Vérifie si le serveur est whitelisté (si whitelist non vide)
      const wlCount = db.prepare('SELECT COUNT(*) as c FROM whitelist').get().c;
      if (wlCount > 0) {
        const isWl = db.prepare('SELECT 1 FROM whitelist WHERE guild_id = ?').get(interaction.guildId);
        if (!isWl) {
          logger.warn(`Serveur non whitelisté : ${interaction.guildId}`);
          return interaction.reply({
            content: '❌ Ce serveur n\'est pas autorisé à utiliser Zebry-Tools.',
            ephemeral: true,
          });
        }
      }

      // Vérifie le mode du serveur (text/slash/hybrid)
      const settings = getGuild(interaction.guildId);
      if (settings.mode === 'text') {
        return interaction.reply({
          content: `❌ Les commandes slash sont désactivées sur ce serveur. Utilise \`${settings.prefix}${cmd.name}\`.`,
          ephemeral: true,
        });
      }

      // Log de la commande
      logger.command({
        user: interaction.user.tag,
        userId: interaction.user.id,
        guild: interaction.guild?.name ?? 'DM',
        guildId: interaction.guildId ?? 'DM',
        command: interaction.commandName,
        args: interaction.options?.data?.map(o => ({
          name: o.name,
          value: o.value,
        })) ?? [],
      });

      const startTime = Date.now();

      try {
        await cmd.execute(interaction, [], client);
        const duration = Date.now() - startTime;
        logger.debug(`  ⏱️ ${interaction.commandName} exécutée en ${duration}ms`);
      } catch (err) {
        logger.commandError({
          command: interaction.commandName,
          user: interaction.user.tag,
          guild: interaction.guild?.name ?? 'DM',
          err,
        });

        const reply = {
          content: '❌ Une erreur est survenue lors de l\'exécution de la commande.',
          ephemeral: true,
        };

        try {
          if (interaction.replied || interaction.deferred) {
            await interaction.followUp(reply);
          } else {
            await interaction.reply(reply);
          }
        } catch (replyErr) {
          logger.error('Impossible d\'envoyer la réponse d\'erreur', replyErr);
        }
      }
      return;
    }

    // ─────────────────────────────────────────────
    // Boutons (help, pagination, etc.)
    // ─────────────────────────────────────────────
    if (interaction.isButton()) {
      logger.debug(`Bouton cliqué : ${interaction.customId} par ${interaction.user.tag}`);

      try {
        // Bouton de fermeture du help
        if (interaction.customId === 'help_close') {
          return interaction.update({ components: [] });
        }

        // Autres boutons : à gérer selon les modules
        // Exemple : pagination
        if (interaction.customId.startsWith('page_')) {
          // Logique de pagination
          return;
        }
      } catch (err) {
        logger.error(`Erreur bouton ${interaction.customId}`, err);
      }
      return;
    }

    // ─────────────────────────────────────────────
    // Menus déroulants (help modules, etc.)
    // ─────────────────────────────────────────────
    if (interaction.isStringSelectMenu()) {
      logger.debug(`Menu utilisé : ${interaction.customId} par ${interaction.user.tag}`);

      try {
        if (interaction.customId === 'help_module') {
          const module = interaction.values[0];
          const { EmbedBuilder } = await import('discord.js');
          const { config } = await import('../config.js');

          const cmds = [...client.commands.values()].filter(c => c.module === module);
          const embed = new EmbedBuilder()
            .setColor(config.colors.primary)
            .setTitle(`🦓 Zebry-Tools — ${module}`)
            .setDescription(
              cmds.map(c => `\`${c.name}\` — ${c.description || ''}`).join('\n') || 'Aucune commande.'
            )
            .setFooter({ text: `${cmds.length} commande(s)` });

          return interaction.update({ embeds: [embed] });
        }
      } catch (err) {
        logger.error(`Erreur menu ${interaction.customId}`, err);
      }
      return;
    }

    // ─────────────────────────────────────────────
    // Modals (formulaires)
    // ─────────────────────────────────────────────
    if (interaction.isModalSubmit()) {
      logger.debug(`Modal soumis : ${interaction.customId} par ${interaction.user.tag}`);
      // À implémenter selon les modules
      return;
    }

    // ─────────────────────────────────────────────
    // Autocomplétion
    // ─────────────────────────────────────────────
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