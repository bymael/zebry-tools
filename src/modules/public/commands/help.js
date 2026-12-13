import { SlashCommandBuilder, EmbedBuilder, ActionRowBuilder, ButtonBuilder, ButtonStyle } from 'discord.js';
import { config } from '../../../config.js';

// Liste des modules dans l'ordre d'affichage
const MODULES = [
  { id: 'public', label: 'Commandes publiques' },
  { id: 'levels', label: 'Levels' },
  { id: 'invites', label: 'Invitations' },
  { id: 'stats', label: 'Statistiques' },
  { id: 'server', label: 'Gestion du serveur' },
  { id: 'botcontrol', label: 'Contrôle du bot' },
];

// Formate les arguments d'une commande (ex: <date>, [membre])
function getCommandUsage(cmd) {
  let usage = `/${cmd.name}`;
  if (cmd.data?.options) {
    for (const opt of cmd.data.options) {
      // Gère les sous-commandes
      if (opt.type === 1) { // SUB_COMMAND
        usage += ` ${opt.name}`;
        if (opt.options) {
          for (const subOpt of opt.options) {
            usage += subOpt.required ? ` <${subOpt.name}>` : ` [${subOpt.name}]`;
          }
        }
      } else {
        usage += opt.required ? ` <${opt.name}>` : ` [${opt.name}]`;
      }
    }
  }
  return usage;
}

// Génère l'embed pour un module donné
export function buildHelpEmbed(moduleId, client) {
  const moduleInfo = MODULES.find(m => m.id === moduleId) || MODULES[0];
  const cmds = [...client.commands.values()].filter(c => c.module === moduleInfo.id);

  // Construction de la description
  let description = '';
  if (!cmds.length) {
    description = '*Aucune commande dans ce module.*';
  } else {
    description = cmds.map(c => {
      const usage = getCommandUsage(c);
      const desc = c.description || 'Pas de description.';
      // Format exact de la capture : commande sur une ligne, description en dessous
      return `\`${usage}\`\n${desc}`;
    }).join('\n\n');
  }

  const embed = new EmbedBuilder()
    .setColor(config.colors.primary) // Couleur bleue (ex: #5865F2)
    .setAuthor({ name: moduleInfo.label })
    .setDescription(description)
    .setFooter({ 
      text: `${cmds.length} commande(s) • Page ${MODULES.findIndex(m => m.id === moduleId) + 1}/${MODULES.length}` 
    });

  return embed;
}

// Génère les boutons de navigation
export function buildHelpButtons(currentModuleId, disabled = false) {
  const currentIndex = MODULES.findIndex(m => m.id === currentModuleId);
  const prevIndex = currentIndex > 0 ? currentIndex - 1 : MODULES.length - 1;
  const nextIndex = currentIndex < MODULES.length - 1 ? currentIndex + 1 : 0;

  const row = new ActionRowBuilder().addComponents(
    new ButtonBuilder()
      .setCustomId(`help_prev_${MODULES[prevIndex].id}`)
      .setEmoji('◀️')
      .setStyle(ButtonStyle.Primary)
      .setDisabled(disabled),
    new ButtonBuilder()
      .setCustomId(`help_next_${MODULES[nextIndex].id}`)
      .setEmoji('▶️')
      .setStyle(ButtonStyle.Primary)
      .setDisabled(disabled)
  );

  return row;
}

export default {
  name: 'help',
  description: 'Affiche l\'aide du bot',
  data: new SlashCommandBuilder()
    .setName('help')
    .setDescription('Affiche l\'aide du bot')
    .addStringOption(o => o
      .setName('module')
      .setDescription('Module spécifique')
      .addChoices(...MODULES.map(m => ({ name: m.label, value: m.id })))),

  async execute(ctx, args = [], client) {
    const isSlash = ctx.isChatInputCommand?.();
    const moduleArg = isSlash ? ctx.options.getString('module') : args[0];
    
    // Si un module est précisé, on l'affiche, sinon on affiche le premier
    const currentModuleId = moduleArg && MODULES.some(m => m.id === moduleArg) 
      ? moduleArg 
      : MODULES[0].id;

    const embed = buildHelpEmbed(currentModuleId, client);
    const row = buildHelpButtons(currentModuleId);

    const payload = { embeds: [embed], components: [row] };

    if (isSlash) {
      await ctx.reply(payload);
    } else {
      await ctx.reply(payload);
    }
  },
};
