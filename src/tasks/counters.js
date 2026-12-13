import cron from 'node-cron';
import { updateCounters } from '../utils/counters.js';

export function startCountersTask(client) {
  // Toutes les 10 minutes (respecte les rate limits Discord)
  cron.schedule('*/10 * * * *', async () => {
    await updateCounters(client);
  });
}