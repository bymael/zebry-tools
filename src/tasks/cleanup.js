import cron from 'node-cron';
import db from '../database/db.js';

export function startCleanupTask(client) {
  // Tous les jours à 03:00
  cron.schedule('0 3 * * *', async () => {
    console.log('🧹 Nettoyage...');

    // Supprime les invites log de plus de 90 jours
    const cutoff = Date.now() - 90 * 86400000;
    db.prepare('DELETE FROM invite_log WHERE joined_at < ? AND left_at IS NOT NULL').run(cutoff);

    // Supprime les anciens pseudos de plus de 180 jours
    db.prepare('DELETE FROM prevnames WHERE changed_at < ?').run(Date.now() - 180 * 86400000);

    console.log('🧹 Nettoyage terminé.');
  });
}