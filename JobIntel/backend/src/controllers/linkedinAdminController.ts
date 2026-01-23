import { Request, Response } from 'express';
import { v4 as uuidv4 } from 'uuid';
import { logger } from '../utils/logger';
import { Job } from '../models/Job';
import { SyncLog } from '../models/SyncLog';
import { LinkedInSource } from '../models/LinkedInSource';
import {
  linkedInJobService,
  linkedInScraper
} from '../services/linkedin';
import { transformLinkedInJobWithEnhancements } from '../services/linkedin/jobTransformer';

/**
 * Trigger LinkedIn job sync for configured keywords
 */
export const triggerLinkedInSync = async (req: Request, res: Response) => {
  try {
    const { keywords, locations = ['India'], limit = 50, force = false } = req.body;

    // If no keywords provided, get from LinkedInSource collection
    let keysToSync: string[] = keywords || [];
    if (keysToSync.length === 0) {
      const sources = await LinkedInSource.find({ active: true });
      keysToSync = sources.map(s => s.keyword);
    }

    if (keysToSync.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'No keywords provided and no active sources configured'
      });
    }

    const syncId = uuidv4();
    const syncStartTime = Date.now();

    // Create sync log entry
    const syncLog = await SyncLog.create({
      syncId,
      source: 'linkedin',
      keywords: keysToSync,
      status: 'in_progress',
      startedAt: new Date()
    });

    logger.info('[LinkedIn Sync] Started', { syncId, keywords: keysToSync });

    // Return immediately with syncId
    res.json({
      success: true,
      syncId,
      status: 'started',
      message: 'LinkedIn sync initiated. Check status using syncId.'
    });

    // Run sync in background (non-blocking)
    performLinkedInSync(syncId, keysToSync, locations, limit).catch(error => {
      logger.error('[LinkedIn Sync] Background job error:', { syncId, error });
    });

  } catch (error) {
    logger.error('[LinkedIn Sync] Trigger error:', { error });
    res.status(500).json({
      success: false,
      message: 'Error triggering sync',
      error: error instanceof Error ? error.message : 'Unknown error'
    });
  }
};

/**
 * Background sync process
 */
async function performLinkedInSync(
  syncId: string,
  keywords: string[],
  locations: string[],
  limit: number
): Promise<void> {
  try {
    let totalProcessed = 0;
    let totalAdded = 0;
    let totalUpdated = 0;
    let totalDuplicates = 0;
    let totalErrors = 0;

    const syncStartTime = Date.now();

    // Fetch the sync log entry
    const syncLog = await SyncLog.findOne({ syncId });
    if (!syncLog) {
      logger.error('[LinkedIn Sync] Sync log not found', { syncId });
      return;
    }

    for (const keyword of keywords) {
      for (const location of locations) {
        try {
          logger.info(`[LinkedIn Sync] Processing keyword: "${keyword}" in ${location}`, { syncId });

          // Add to sync log
          await SyncLog.findByIdAndUpdate(syncLog._id, {
            $push: {
              logs: {
                timestamp: new Date(),
                message: `Starting sync for "${keyword}" in ${location}`,
                status: 'info'
              }
            }
          });

          // Search jobs on LinkedIn
          const jobs = await linkedInScraper.searchJobsWithFilters({
            keyword,
            location,
            limit
          });

          if (!jobs || jobs.length === 0) {
            logger.warn(`[LinkedIn Sync] No jobs found for "${keyword}"`, { syncId });
            continue;
          }

          logger.info(`[LinkedIn Sync] Found ${jobs.length} jobs for "${keyword}"`, { syncId });

          // Transform and save jobs
          const bulkOps: any[] = [];
          let keywordAdded = 0;
          let keywordUpdated = 0;

          for (const job of jobs) {
            try {
              // Transform job with Phase 1 enhancements
              const transformed = transformLinkedInJobWithEnhancements(job);

              // Check for duplicate
              const existing = await Job.findOne({
                externalId: transformed.externalId,
                source: 'linkedin'
              });

              if (existing) {
                totalDuplicates++;
              } else {
                // Prepare bulk insert
                bulkOps.push({
                  insertOne: {
                    document: transformed
                  }
                });
                keywordAdded++;
              }
            } catch (jobError) {
              logger.warn(`[LinkedIn Sync] Error processing job`, { syncId, error: jobError });
              totalErrors++;

              await SyncLog.findByIdAndUpdate(syncLog._id, {
                $push: {
                  logs: {
                    timestamp: new Date(),
                    message: `Error processing job: ${jobError instanceof Error ? jobError.message : 'Unknown'}`,
                    status: 'error'
                  },
                  errors: jobError instanceof Error ? jobError.message : 'Unknown error'
                }
              });
            }
          }

          // Execute bulk operations
          if (bulkOps.length > 0) {
            try {
              const result = await Job.collection.bulkWrite(bulkOps as any);
              keywordUpdated = result.insertedCount || 0;
              totalAdded += keywordUpdated;
              totalProcessed += jobs.length;

              logger.info(`[LinkedIn Sync] Saved jobs for "${keyword}"`, {
                syncId,
                added: keywordAdded,
                duplicates: jobs.length - keywordAdded
              });
            } catch (bulkError) {
              logger.error(`[LinkedIn Sync] Bulk write error for "${keyword}"`, { syncId, error: bulkError });
              totalErrors += bulkOps.length;
            }
          }

          // Update source's last synced time
          await LinkedInSource.findOneAndUpdate(
            { keyword: keyword.toLowerCase() },
            {
              lastSynced: new Date(),
              jobCount: (totalAdded + totalDuplicates),
              nextSyncDate: calculateNextSyncDate(6) // 6 hours
            },
            { upsert: true }
          );

          // Log progress
          await SyncLog.findByIdAndUpdate(syncLog._id, {
            $push: {
              logs: {
                timestamp: new Date(),
                message: `Processed ${jobs.length} jobs for "${keyword}" (${keywordAdded} new, ${jobs.length - keywordAdded} duplicates)`,
                status: 'info'
              }
            },
            $set: {
              'statistics.processed': totalProcessed,
              'statistics.added': totalAdded,
              'statistics.duplicates': totalDuplicates,
              'statistics.errors': totalErrors
            }
          });

        } catch (keywordError) {
          logger.error(`[LinkedIn Sync] Error processing keyword "${keyword}"`, {
            syncId,
            error: keywordError
          });
          totalErrors++;

          await SyncLog.findByIdAndUpdate(syncLog._id, {
            $push: {
              logs: {
                timestamp: new Date(),
                message: `Error with keyword "${keyword}": ${keywordError instanceof Error ? keywordError.message : 'Unknown'}`,
                status: 'error'
              }
            }
          });
        }
      }
    }

    // Mark sync as completed
    const duration = Math.round((Date.now() - syncStartTime) / 1000);
    await SyncLog.findByIdAndUpdate(syncLog._id, {
      $set: {
        status: 'completed',
        completedAt: new Date(),
        'statistics.processed': totalProcessed,
        'statistics.added': totalAdded,
        'statistics.updated': totalUpdated,
        'statistics.duplicates': totalDuplicates,
        'statistics.errors': totalErrors,
        'statistics.duration': duration
      }
    });

    logger.info('[LinkedIn Sync] Completed', {
      syncId,
      totalAdded,
      totalUpdated,
      totalDuplicates,
      totalErrors,
      duration
    });

  } catch (error) {
    logger.error('[LinkedIn Sync] Fatal error', { syncId, error });
    await SyncLog.findByIdAndUpdate(syncLog._id, {
      $set: {
        status: 'failed'
      },
      $push: {
        logs: {
          timestamp: new Date(),
          message: `Fatal error: ${error instanceof Error ? error.message : 'Unknown'}`,
          status: 'error'
        },
        errors: error instanceof Error ? error.message : 'Unknown error'
      }
    });
  }
}

/**
 * Get sync status
 */
export const getSyncStatus = async (req: Request, res: Response) => {
  try {
    const { syncId } = req.params;

    const syncLog = await SyncLog.findOne({ syncId });

    if (!syncLog) {
      return res.status(404).json({
        success: false,
        message: 'Sync not found'
      });
    }

    res.json({
      success: true,
      data: syncLog
    });
  } catch (error) {
    logger.error('Error getting sync status', { error });
    res.status(500).json({
      success: false,
      error: error instanceof Error ? error.message : 'Unknown error'
    });
  }
};

/**
 * Get recent sync logs
 */
export const getSyncLogs = async (req: Request, res: Response) => {
  try {
    const { limit = 10 } = req.query;

    const logs = await SyncLog.find()
      .sort({ startedAt: -1 })
      .limit(Number(limit));

    res.json({
      success: true,
      count: logs.length,
      data: logs
    });
  } catch (error) {
    logger.error('Error getting sync logs', { error });
    res.status(500).json({
      success: false,
      error: error instanceof Error ? error.message : 'Unknown error'
    });
  }
};

/**
 * Get all LinkedIn sources
 */
export const getLinkedInSources = async (req: Request, res: Response) => {
  try {
    const sources = await LinkedInSource.find().sort({ createdAt: -1 });

    res.json({
      success: true,
      count: sources.length,
      data: sources
    });
  } catch (error) {
    logger.error('Error getting LinkedIn sources', { error });
    res.status(500).json({
      success: false,
      error: error instanceof Error ? error.message : 'Unknown error'
    });
  }
};

/**
 * Create new LinkedIn source
 */
export const createLinkedInSource = async (req: Request, res: Response) => {
  try {
    const { keyword, location = 'India', syncFrequency = '6hourly' } = req.body;

    if (!keyword) {
      return res.status(400).json({
        success: false,
        message: 'Keyword is required'
      });
    }

    // Check if source already exists
    const existing = await LinkedInSource.findOne({ keyword: keyword.toLowerCase() });
    if (existing) {
      return res.status(409).json({
        success: false,
        message: 'Source with this keyword already exists'
      });
    }

    const source = await LinkedInSource.create({
      keyword: keyword.toLowerCase(),
      location,
      syncFrequency,
      active: true,
      nextSyncDate: new Date()
    });

    logger.info('LinkedIn source created', { keyword });

    res.json({
      success: true,
      data: source
    });
  } catch (error) {
    logger.error('Error creating LinkedIn source', { error });
    res.status(500).json({
      success: false,
      error: error instanceof Error ? error.message : 'Unknown error'
    });
  }
};

/**
 * Update LinkedIn source
 */
export const updateLinkedInSource = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const { active, syncFrequency } = req.body;

    const source = await LinkedInSource.findByIdAndUpdate(
      id,
      {
        ...(active !== undefined && { active }),
        ...(syncFrequency && { syncFrequency })
      },
      { new: true }
    );

    if (!source) {
      return res.status(404).json({
        success: false,
        message: 'Source not found'
      });
    }

    res.json({
      success: true,
      data: source
    });
  } catch (error) {
    logger.error('Error updating LinkedIn source', { error });
    res.status(500).json({
      success: false,
      error: error instanceof Error ? error.message : 'Unknown error'
    });
  }
};

/**
 * Delete LinkedIn source
 */
export const deleteLinkedInSource = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;

    const source = await LinkedInSource.findByIdAndDelete(id);

    if (!source) {
      return res.status(404).json({
        success: false,
        message: 'Source not found'
      });
    }

    logger.info('LinkedIn source deleted', { keyword: source.keyword });

    res.json({
      success: true,
      message: 'Source deleted'
    });
  } catch (error) {
    logger.error('Error deleting LinkedIn source', { error });
    res.status(500).json({
      success: false,
      error: error instanceof Error ? error.message : 'Unknown error'
    });
  }
};

/**
 * Get LinkedIn sync statistics
 */
export const getLinkedInStats = async (req: Request, res: Response) => {
  try {
    const totalJobs = await Job.countDocuments({ source: 'linkedin' });
    const totalSyncs = await SyncLog.countDocuments();
    const completedSyncs = await SyncLog.countDocuments({ status: 'completed' });
    const activeSources = await LinkedInSource.countDocuments({ active: true });

    const lastSync = await SyncLog.findOne().sort({ completedAt: -1 });

    res.json({
      success: true,
      data: {
        totalJobs,
        totalSyncs,
        completedSyncs,
        activeSources,
        lastSync: lastSync || null
      }
    });
  } catch (error) {
    logger.error('Error getting LinkedIn stats', { error });
    res.status(500).json({
      success: false,
      error: error instanceof Error ? error.message : 'Unknown error'
    });
  }
};

/**
 * Helper function to calculate next sync date
 */
function calculateNextSyncDate(hoursFromNow: number): Date {
  const nextDate = new Date();
  nextDate.setHours(nextDate.getHours() + hoursFromNow);
  return nextDate;
}

// For closure compatibility
const syncLog = { _id: '' } as any;
