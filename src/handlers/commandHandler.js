import fs from 'fs';
import path from 'path';
import { fileURLToPath, pathToFileURL } from 'url';
import db from '../database/db.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const modulesPath = path.join(__dirname, '../modules');

/**
 * Charge toutes les commandes depuis src/modules/<module>/commands/*.js
 * et les enregistre dans client.commands et client.slashCommands.
 */
export async function loadCommands(client) {
  client.commands = new Map();
  client.slashCommands = [];

  if (!fs.existsSync(modulesPath)) {
    console.warn('⚠️ Dossier modules introuvable :', modulesPath);
    return;
  }

  const modules = fs.readdirSync(modulesPath, { withFileTypes: true })
    .filter(d => d.isDirectory())
    .map(d => d.name);

  let total = 0;

  for (const moduleName of modules) {
    const cmdDir = path.join(modulesPath, moduleName, 'commands');
    if (!fs.existsSync(cmdDir)) continue;

    for (const file of fs.readdirSync(cmdDir).filter(f => f.endsWith('.js'))) {
      const filePath = path.join(cmdDir, file);
      try {
        const mod = await import(pathToFileURL(filePath).href);
        const cmd = mod.default;

        if (!cmd?.name) {
          console.warn(`⚠️ ${moduleName}/${file} : pas de nom, ignoré.`);
          continue;
        }
        if (typeof cmd.execute !== 'function') {
          console.warn(`⚠️ ${moduleName}/${file} : pas de execute(), ignoré.`);
          continue;
        }

        client.commands.set(cmd.name, { ...cmd, module: moduleName });
        if (cmd.data) client.slashCommands.push(cmd.data);
        total++;
      } catch (err) {
        console.error(`❌ Erreur ${moduleName}/${file} :`, err.message);
      }
    }
  }

  console.log(`📦 ${total} commande(s) chargée(s).`);
}

/**
 * Résout un nom saisi par l'utilisateur vers une commande réelle.
 * Si le nom est un alias configuré sur le serveur, retourne la commande originale.
 * Sinon, retourne la commande correspondante si elle existe.
 *
 * @param {Client} client
 * @param {string} guildId
 * @param {string} name
 * @returns {{ name: string, cmd: object } | null}
 */
export function resolveCommand(client, guildId, name) {
  const lower = name.toLowerCase().trim();

  // 1. Alias configuré sur ce serveur ?
  if (guildId) {
    const alias = db.prepare('SELECT original_name FROM command_aliases WHERE guild_id = ? AND alias = ?')
      .get(guildId, lower);
    if (alias) {
      const cmd = client.commands.get(alias.original_name);
      if (cmd) return { name: alias.original_name, cmd };
    }
  }

  // 2. Commande directe ?
  const cmd = client.commands.get(lower);
  if (cmd) return { name: lower, cmd };

  return null;
}