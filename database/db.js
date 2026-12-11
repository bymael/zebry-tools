import Database from 'better-sqlite3';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const db = new Database(path.join(__dirname, '../../data.db'));
db.pragma('journal_mode = WAL');
db.exec(fs.readFileSync(path.join(__dirname, 'schema.sql'), 'utf8'));

export function getGuild(guildId) {
  let row = db.prepare('SELECT * FROM guilds WHERE id = ?').get(guildId);
  if (!row) {
    db.prepare('INSERT INTO guilds (id) VALUES (?)').run(guildId);
    row = db.prepare('SELECT * FROM guilds WHERE id = ?').get(guildId);
  }
  return row;
}

export function getUser(guildId, userId) {
  let row = db.prepare('SELECT * FROM users WHERE guild_id = ? AND user_id = ?').get(guildId, userId);
  if (!row) {
    db.prepare('INSERT INTO users (guild_id, user_id) VALUES (?, ?)').run(guildId, userId);
    row = db.prepare('SELECT * FROM users WHERE guild_id = ? AND user_id = ?').get(guildId, userId);
  }
  return row;
}

export function xpForLevel(level) {
  return Math.floor(100 * Math.pow(level + 1, 1.5));
}

export default db;