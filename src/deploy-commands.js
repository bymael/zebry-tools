import { REST, Routes } from 'discord.js';
import { config } from './config.js';
import { loadCommands } from './handlers/commandHandler.js';

/**
 * Script de déploiement des slash commands.
 *
 * Usage :
 *   npm run deploy          → déploie sur le serveur GUILD_ID (test)
 *   npm run deploy --global → déploie globalement (production, 1h de propagation)
 */

const isGlobal = process.argv.includes('--global');

// Client factice pour charger les commandes sans se connecter
const fakeClient = {
  commands: new Map(),
  slashCommands: [],
};

console.log('🔄 Chargement des commandes...');
await loadCommands(fakeClient);
console.log(`✅ ${fakeClient.slashCommands.length} commandes chargées.`);

const rest = new REST().setToken(config.token);

try {
  if (isGlobal) {
    console.log('🌍 Déploiement GLOBAL des commandes...');
    const data = await rest.put(
      Routes.applicationCommands(config.clientId),
      { body: fakeClient.slashCommands.map(c => c.toJSON()) }
    );
    console.log(`✅ ${data.length} commandes déployées globalement.`);
    console.log('⏳ Propagation : jusqu\'à 1 heure.');
  } else {
    if (!config.guildId) {
      console.error('❌ GUILD_ID manquant dans .env pour le déploiement local.');
      process.exit(1);
    }
    console.log(`🏠 Déploiement sur le serveur ${config.guildId}...`);
    const data = await rest.put(
      Routes.applicationGuildCommands(config.clientId, config.guildId),
      { body: fakeClient.slashCommands.map(c => c.toJSON()) }
    );
    console.log(`✅ ${data.length} commandes déployées sur le serveur.`);
    console.log('⏳ Propagation : immédiate (quelques secondes).');
  }
} catch (err) {
  console.error('❌ Erreur lors du déploiement :');
  console.error(err);
  process.exit(1);
}