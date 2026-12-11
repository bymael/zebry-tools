import { SlashCommandBuilder, EmbedBuilder } from 'discord.js';
import { config } from '../../../config.js';

const moduleDescriptions = {
  levels: '🎚️ XP, niveaux, rôles de niveau',
  invites: '📨 Invitations, join/leave',
  stats: '📊 Compteurs, graphes, starboard',
  server: '🛠️ Profil, réputation, anniversaires',
  botcontrol: '🤖 Contrôle du bot, owner, whitelist',
  public: '👤 Commandes utilisateur',
};

export default {
  name: 'help',
  description: 'Affiche l\'aide de Zebry-Tools',
  data: new SlashCommandBuilder()
    .setName('help')
    .setDescription('Affiche l\'aide de Zebry-Tools')
    .addStringOption(o => o.setName('module').setDescription('Module').addChoices(
      ...Object.keys(moduleDescriptions).map(k => ({ name: k, value: k }))
    )),
  async execute(ctx, args = [], client) {
    const isSlash = ctx.isChatInputCommand?.();
    const module = isSlash ? ctx.options.getString('module') : args[0];

    if (module) {
      const cmds = [...client.commands.values()].filter(c => c.module === module);
      const embed = new EmbedBuilder()
        .setColor(config.colors.primary)
        .setTitle(`🦓 Zebry-Tools — ${module}`)
        .setDescription(cmds.map(c => `\`${c.name}\` — ${c.description || ''}`).join('\n') || 'Aucune.');
      return isSlash ? ctx.reply({ embeds: [embed] }) : ctx.reply({ embeds: [embed] });
    }

    const embed = new EmbedBuilder()
      .setColor(config.colors.primary)
      .setTitle('🦓 Zebry-Tools — Aide')
      .setDescription(Object.entries(moduleDescriptions).map(([k, v]) => `**${v}** → \`;help ${k}\``).join('\n'))
      .setFooter({ text: `Préfixe : ${client.prefix} | /help pour les slash` });

    isSlash ? ctx.reply({ embeds: [embed] }) : ctx.reply({ embeds: [embed] });
  },
};