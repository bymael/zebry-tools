import { logger } from '../logger.js';
import db, { getGuild } from '../database/db.js';
import { resolveCommand } from '../handlers/commandHandler.js';
import { buildHelpEmbed, buildHelpButtons } from '../modules/public/commands/help.js'; // ← Import ajouté

export default {
  name: 'interactionCreate',

  async execute(interaction, client) {
    // ─── Slash commands ───
    if (interaction.isChatInputCommand()) {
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

      const wlCount = db.prepare('SELECT COUNT(*) as c FROM whitelist').get().c;
      if (wlCount > 0) {
        const isWl = db.prepare('SELECT 1 FROM whitelist WHERE guild_id = ?').get(interaction.guildId);
        if (!isWl) {
          return interaction.reply({ content: '❌ Ce serveur n\'est pas autorisé à utiliser Zebry-Tools.', ephemeral: true });
        }
      }

      const settings = getGuild(interaction.guildId);
      if (settings.mode === 'text') {
        return interaction.reply({ content: `❌ Les slash commands sont désactivées. Utilise \`${settings.prefix}${resolvedName}\`.`, ephemeral: true });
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
        logger.commandError({ command: resolvedName, user: interaction.user.tag, guild: interaction.guild?.name ?? 'DM', err });
        const reply = { content: '❌ Une erreur est survenue.', ephemeral: true };
        try {
          if (interaction.replied || interaction.deferred) await interaction.followUp(reply);
          else await interaction.reply(reply);
        } catch {}
      }
      return;
    }

    // ─── Boutons (Menu Help) ───
    if (interaction.isButton()) {
      logger.debug(`Bouton : ${interaction.customId} par ${interaction.user.tag}`);
      
      try {
        // Gestion des boutons de l'aide (help_prev_module ou help_next_module)
        if (interaction.customId.startsWith('help_')) {
          const [, action, moduleId] = interaction.customId.split('_');
          
          // Mise à jour de l'embed et des boutons
          const embed = buildHelpEmbed(moduleId, client);
          const row = buildHelpButtons(moduleId);
          
          return interaction.update({ embeds: [embed], components: [row] });
        }

        if (interaction.customId === 'help_close') {
          return interaction.update({ components: [] });
        }
      } catch (err) {
        logger.error(`Erreur bouton ${interaction.customId}`, err);
      }
      return;
    }

    // ─── Menus (Select menu) ───
    if (interaction.isStringSelectMenu()) {
      logger.debug(`Menu : ${interaction.customId} par ${interaction.user.tag}`);
      try {
        if (interaction.customId === 'help_module') {
          const moduleId = interaction.values[0];
          const embed = buildHelpEmbed(moduleId, client);
          const row = buildHelpButtons(moduleId);
          return interaction.update({ embeds: [embed], components: [row] });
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
