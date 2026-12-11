import { Client, GatewayIntentBits, Partials } from 'discord.js';
import { config } from './config.js';
import { loadCommands } from './handlers/commandHandler.js';
import { loadEvents } from './handlers/eventHandler.js';
import { startAllTasks } from './tasks/index.js';
import { initInviteCache } from './events/guildMemberAdd.js';
import { logger } from './logger.js';

// ─────────────────────────────────────────────────────────
// Création du client Discord
// ─────────────────────────────────────────────────────────
const client = new Client({
  intents: [
    GatewayIntentBits.Guilds,
    GatewayIntentBits.GuildMembers,
    GatewayIntentBits.GuildMessages,
    GatewayIntentBits.MessageContent,
    GatewayIntentBits.GuildVoiceStates,
    GatewayIntentBits.GuildInvites,
    GatewayIntentBits.GuildPresences,
    GatewayIntentBits.GuildMessageReactions,
  ],
  partials: [
    Partials.GuildMember,
    Partials.Message,
    Partials.Reaction,
    Partials.User,
  ],
});

client.prefix = config.defaultPrefix;

// ─────────────────────────────────────────────────────────
// Gestion des erreurs globales
// ─────────────────────────────────────────────────────────
client.on('error', (err) => {
  logger.error('Erreur client Discord', err);
});

client.on('warn', (msg) => {
  logger.warn(`Avertissement Discord : ${msg}`);
});

process.on('unhandledRejection', (reason, promise) => {
  logger.error('Unhandled Rejection', reason instanceof Error ? reason : new Error(String(reason)));
});

process.on('uncaughtException', (err) => {
  logger.error('Uncaught Exception', err);
});

process.on('SIGINT', async () => {
  logger.info('SIGINT reçu — arrêt propre du bot...');
  client.destroy();
  process.exit(0);
});

process.on('SIGTERM', async () => {
  logger.info('SIGTERM reçu — arrêt propre du bot...');
  client.destroy();
  process.exit(0);
});

// ─────────────────────────────────────────────────────────
// Chargement des commandes et events
// ─────────────────────────────────────────────────────────
logger.info('🔄 Chargement des commandes...');
await loadCommands(client);

logger.info('🔄 Chargement des événements...');
await loadEvents(client);

// ─────────────────────────────────────────────────────────
// Démarrage du bot
// ─────────────────────────────────────────────────────────
client.once('ready', async () => {
  logger.success(`🦓 Zebry-Tools connecté en tant que ${client.user.tag}`);
  logger.info(`🌐 ${client.guilds.cache.size} serveur(s) connecté(s)`);
  logger.info(`👥 ${client.guilds.cache.reduce((a, g) => a + g.memberCount, 0)} membres au total`);

  // Statut par défaut
  client.user.setActivity(`${client.prefix}help | Zebry-Tools`, { type: 3 });

  // Initialise le cache des invitations pour chaque serveur
  logger.info('📨 Initialisation du cache des invitations...');
  for (const guild of client.guilds.cache.values()) {
    try {
      await initInviteCache(guild);
      logger.debug(`  ✅ Cache invites : ${guild.name}`);
    } catch (err) {
      logger.warn(`  ⚠️ Cache invites échoué pour ${guild.name} : ${err.message}`);
    }
  }

  // Lancement des tâches cron
  logger.info('⏰ Démarrage des tâches cron...');
  startAllTasks(client);

  logger.success('✅ Zebry-Tools est prêt.');
});

// ─────────────────────────────────────────────────────────
// Connexion
// ─────────────────────────────────────────────────────────
logger.info('🔌 Connexion à Discord...');

client.login(config.token).catch((err) => {
  logger.error('Échec de connexion à Discord', err);
  process.exit(1);
});

// ─────────────────────────────────────────────────────────
// Gestion des erreurs non capturées dans les events
// ─────────────────────────────────────────────────────────
export { client };