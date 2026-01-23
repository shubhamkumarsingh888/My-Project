import cron from 'node-cron';
import { linkedInJobService } from '../services/linkedin';
import { logger } from '../utils/logger';

/**
 * Initialize LinkedIn job synchronization scheduler
 * Runs every 6 hours: 12 AM, 6 AM, 12 PM, 6 PM
 */
export function initializeLinkedInScheduler() {
  try {
    // Schedule LinkedIn sync every 6 hours
    cron.schedule('0 0,6,12,18 * * *', async () => {
      try {
        logger.info('🔄 Starting scheduled LinkedIn job sync');
        const startTime = Date.now();

        const result = await linkedInJobService.scheduledSyncJob();

        const duration = ((Date.now() - startTime) / 1000).toFixed(2);
        logger.info(`✅ LinkedIn sync completed in ${duration}s`, {
          fetched: result.totalFetched,
          saved: result.totalSaved,
        });
      } catch (error) {
        logger.error('❌ Error in scheduled LinkedIn sync:', { error });
      }
    });

    logger.info('✅ LinkedIn scheduler initialized (runs every 6 hours)');
  } catch (error) {
    logger.error('Failed to initialize LinkedIn scheduler:', { error });
  }
}

/**
 * Alternative: Manual trigger for testing
 * Run immediate sync on demand
 */
export async function triggerImmediateLinkedInSync() {
  try {
    logger.info('🔄 Triggering immediate LinkedIn sync (manual)');
    const result = await linkedInJobService.scheduledSyncJob();
    logger.info('✅ Immediate sync completed', {
      fetched: result.totalFetched,
      saved: result.totalSaved,
    });
    return result;
  } catch (error) {
    logger.error('Error in immediate sync:', { error });
    throw error;
  }
}

export default initializeLinkedInScheduler;
