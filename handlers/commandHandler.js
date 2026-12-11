import fs from 'fs';
import path from 'path';
import { fileURLToPath, pathToFileURL } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const modulesPath = path.join(__dirname, '../modules');

/**
 * Charge toutes les commandes depuis src/modules/<module>/commands/*.js
 * et les enregistre dans client.commands (Map) et client.slashCommands (Array).
 */
export async function loadCommands(client) {
  client.commands = new Map();
  client.slashCommands = [];

  // Vérifie que le dossier modules existe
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

    const files = fs.readdirSync(cmdDir).filter(f => f.endsWith('.js'));

    for (const file of files) {
      const filePath = path.join(cmdDir, file);
      try {
        const mod = await import(pathToFileURL(filePath).href);
        const cmd = mod.default;

        if (!cmd) {
          console.warn(`⚠️ ${moduleName}/${file} : pas de default export, ignoré.`);
          continue;
        }

        if (!cmd.name) {
          console.warn(`⚠️ ${moduleName}/${file} : pas de propriété "name", ignoré.`);
          continue;
        }

        if (typeof cmd.execute !== 'function') {
          console.warn(`⚠️ ${moduleName}/${file} : pas de fonction "execute", ignoré.`);
          continue;
        }

        // Enregistrement dans la Map des commandes
        client.commands.set(cmd.name, { ...cmd, module: moduleName });

        // Enregistrement dans le tableau des slash commands (si data existe)
        if (cmd.data) {
          client.slashCommands.push(cmd.data);
        }

        console.log(`  ✅ ${cmd.name.padEnd(20)} [${moduleName}]`);
        total++;
      } catch (err) {
        console.error(`❌ Erreur chargement ${moduleName}/${file} :`, err.message);
      }
    }
  }

  console.log(`\n📦 ${total} commande(s) chargée(s) dans ${modules.length} module(s).\n`);
}