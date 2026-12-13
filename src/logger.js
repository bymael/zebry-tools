import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const logsDir = path.join(__dirname, '../logs');

// Crée le dossier logs s'il n'existe pas
if (!fs.existsSync(logsDir)) {
  fs.mkdirSync(logsDir, { recursive: true });
}

// Fichiers de log
const files = {
  combined: path.join(logsDir, 'combined.log'),
  error: path.join(logsDir, 'error.log'),
};

// Taille max d'un fichier avant rotation (5 MB)
const MAX_SIZE = 5 * 1024 * 1024;

// Rotation : si le fichier dépasse MAX_SIZE, on le renomme en .1 et on repart à zéro
function rotate(file) {
  try {
    if (!fs.existsSync(file)) return;
    const stats = fs.statSync(file);
    if (stats.size < MAX_SIZE) return;

    const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
    const rotated = `${file}.${timestamp}`;
    fs.renameSync(file, rotated);

    // Nettoie les anciens fichiers (garde 7 derniers)
    const dir = path.dirname(file);
    const base = path.basename(file);
    const old = fs.readdirSync(dir)
      .filter(f => f.startsWith(base + '.'))
      .map(f => path.join(dir, f))
      .sort()
      .slice(0, -7);

    for (const f of old) fs.unlinkSync(f);
  } catch (err) {
    console.error('Rotation log échouée :', err.message);
  }
}

// Écrit dans un fichier
function write(file, line) {
  rotate(file);
  try {
    fs.appendFileSync(file, line + '\n');
  } catch (err) {
    console.error('Écriture log échouée :', err.message);
  }
}

// Format de ligne
function format(level, message) {
  const timestamp = new Date().toISOString();
  return `[${timestamp}] [${level.toUpperCase()}] ${message}`;
}

// Couleurs console (ANSI)
const colors = {
  info: '\x1b[36m',      // cyan
  success: '\x1b[32m',   // vert
  warn: '\x1b[33m',      // jaune
  error: '\x1b[31m',     // rouge
  debug: '\x1b[90m',     // gris
  reset: '\x1b[0m',
};

// ─────────────────────────────────────────────────────────
// API publique
// ─────────────────────────────────────────────────────────

export const logger = {
  info(message) {
    const line = format('info', message);
    console.log(`${colors.info}${line}${colors.reset}`);
    write(files.combined, line);
  },

  success(message) {
    const line = format('success', message);
    console.log(`${colors.success}${line}${colors.reset}`);
    write(files.combined, line);
  },

  warn(message) {
    const line = format('warn', message);
    console.warn(`${colors.warn}${line}${colors.reset}`);
    write(files.combined, line);
    write(files.error, line);
  },

  error(message, err) {
    let text = message;
    if (err) {
      text += `\n${err.stack || err.message || err}`;
    }
    const line = format('error', text);
    console.error(`${colors.error}${line}${colors.reset}`);
    write(files.combined, line);
    write(files.error, line);
  },

  debug(message) {
    if (process.env.NODE_ENV !== 'production') {
      const line = format('debug', message);
      console.log(`${colors.debug}${line}${colors.reset}`);
      write(files.combined, line);
    }
  },

  /**
   * Log une commande exécutée (utile pour audit).
   */
  command({ user, userId, guild, guildId, command, args }) {
    const message = `CMD | ${command} | ${user} (${userId}) | ${guild} (${guildId}) | args: ${JSON.stringify(args)}`;
    const line = format('cmd', message);
    console.log(`${colors.info}${line}${colors.reset}`);
    write(files.combined, line);
  },

  /**
   * Log une erreur de commande avec contexte.
   */
  commandError({ command, user, guild, err }) {
    const message = `CMD ERROR | ${command} | ${user} | ${guild} | ${err.stack || err.message}`;
    const line = format('error', message);
    console.error(`${colors.error}${line}${colors.reset}`);
    write(files.combined, line);
    write(files.error, line);
  },
};

export default logger;