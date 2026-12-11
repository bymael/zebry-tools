import fs from 'fs';
import path from 'path';
import { fileURLToPath, pathToFileURL } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const eventsPath = path.join(__dirname, '../events');

/**
 * Charge tous les events depuis src/events/*.js
 * et les enregistre sur le client.
 *
 * Un event doit exporter :
 *   { name, once?, execute }
 */
export async function loadEvents(client) {
  if (!fs.existsSync(eventsPath)) {
    console.warn('⚠️ Dossier events introuvable :', eventsPath);
    return;
  }

  const files = fs.readdirSync(eventsPath).filter(f => f.endsWith('.js'));
  let total = 0;

  for (const file of files) {
    const filePath = path.join(eventsPath, file);
    try {
      const mod = await import(pathToFileURL(filePath).href);
      const event = mod.default;

      if (!event) {
        console.warn(`⚠️ ${file} : pas de default export, ignoré.`);
        continue;
      }

      if (!event.name) {
        console.warn(`⚠️ ${file} : pas de propriété "name", ignoré.`);
        continue;
      }

      if (typeof event.execute !== 'function') {
        console.warn(`⚠️ ${file} : pas de fonction "execute", ignoré.`);
        continue;
      }

      if (event.once) {
        client.once(event.name, (...args) => event.execute(...args, client));
      } else {
        client.on(event.name, (...args) => event.execute(...args, client));
      }

      console.log(`  ✅ ${event.name.padEnd(25)} [${event.once ? 'once' : 'on'}]`);
      total++;
    } catch (err) {
      console.error(`❌ Erreur chargement ${file} :`, err.message);
    }
  }

  console.log(`\n📡 ${total} événement(s) chargé(s).\n`);
}