import { Router, Request, Response } from 'express';
import { linkedInJobService } from '../services/linkedin';
import { authenticateToken } from '../middleware/auth';
import { logger } from '../utils/logger';
import { isAdmin } from '../middleware/admin';
import { Job } from '../models/Job';

const router = Router();

/**
 * Search LinkedIn jobs and sync to database
 * POST /api/jobs/linkedin/search
 * Body: { keyword, location, dateSincePosted, jobType, remoteFilter, salary, experienceLevel, limit, page }
 */
router.post('/search', async (req: Request, res: Response) => {
  try {
    const {
      keyword,
      location = 'India',
      dateSincePosted,
      jobType,
      remoteFilter,
      salary,
      experienceLevel,
      sortBy = 'recent',
      limit = 25,
      page = 0,
      has_verification = false,
      under_10_applicants = false,
      saveToDatabase = true,
    } = req.body;

    // Validate required fields
    if (!keyword || keyword.trim() === '') {
      return res.status(400).json({
        success: false,
        message: 'Keyword is required',
      });
    }

    const result = await linkedInJobService.searchLinkedInJobsWithFilters({
      keyword,
      location,
      dateSincePosted,
      jobType,
      remoteFilter,
      salary,
      experienceLevel,
      sortBy,
      limit: Math.min(Number(limit), 100), // Max 100 jobs per request
      page: Number(page),
      has_verification,
      under_10_applicants,
      saveToDatabase,
    });

    res.json({
      success: true,
      message: 'LinkedIn job search completed',
      data: result,
    });
  } catch (error) {
    logger.error('Error in LinkedIn search endpoint', { error });
    res.status(500).json({
      success: false,
      message: 'Error searching LinkedIn jobs',
      error: error instanceof Error ? error.message : 'Unknown error',
    });
  }
});

/**
 * Get LinkedIn jobs from database (previously synced)
 * GET /api/jobs/linkedin
 * Query: { keyword, location, jobType, remoteFilter, experienceLevel, page, limit }
 */
router.get('/', async (req: Request, res: Response) => {
  try {
    const {
      keyword,
      location,
      jobType,
      remoteFilter,
      experienceLevel,
      remote,
      page = '0',
      limit = '25',
    } = req.query;

    // Build filter
    const filter: any = { source: 'linkedin' };

    if (keyword) {
      filter.$or = [
        { title: { $regex: keyword, $options: 'i' } },
        { company: { $regex: keyword, $options: 'i' } },
        { description: { $regex: keyword, $options: 'i' } },
      ];
    }

    if (location) {
      filter['location.address'] = { $regex: location, $options: 'i' };
    }

    if (jobType) {
      filter.job_type = jobType;
    }

    if (remoteFilter) {
      filter.remote = remoteFilter === 'true';
    }

    if (experienceLevel) {
      filter.experience_level = experienceLevel;
    }

    if (remote) {
      filter.remote = remote === 'true';
    }

    const pageNum = Math.max(0, parseInt(page as string) || 0);
    const limitNum = Math.min(100, Math.max(1, parseInt(limit as string) || 25));
    const skip = pageNum * limitNum;

    const allJobs = await linkedInJobService.getLinkedInJobsFromDB(filter);
    
    // Apply pagination in-memory
    const jobs = allJobs.slice(skip, skip + limitNum);

    const total = await Job.countDocuments(filter);

    res.json({
      success: true,
      data: {
        jobs,
        pagination: {
          page: pageNum,
          limit: limitNum,
          total,
          pages: Math.ceil(total / limitNum),
        },
      },
    });
  } catch (error) {
    logger.error('Error fetching LinkedIn jobs from DB', { error });
    res.status(500).json({
      success: false,
      message: 'Error fetching jobs',
      error: error instanceof Error ? error.message : 'Unknown error',
    });
  }
});

/**
 * Get single LinkedIn job by ID
 * GET /api/jobs/linkedin/:id
 */
router.get('/:id', async (req: Request, res: Response) => {
  try {
    const { id } = req.params;

    const job = await Job.findById(id)
      .populate('companyId')
      .lean();

    if (!job) {
      return res.status(404).json({
        success: false,
        message: 'Job not found',
      });
    }

    if (job.source !== 'linkedin') {
      return res.status(404).json({
        success: false,
        message: 'Job not found',
      });
    }

    res.json({
      success: true,
      data: job,
    });
  } catch (error) {
    logger.error('Error fetching LinkedIn job by ID', { error });
    res.status(500).json({
      success: false,
      message: 'Error fetching job',
      error: error instanceof Error ? error.message : 'Unknown error',
    });
  }
});

/**
 * Admin: Manually trigger sync
 * POST /api/jobs/linkedin/admin/sync
 */
router.post('/admin/sync', authenticateToken, isAdmin, async (req: Request, res: Response) => {
  try {
    const result = await linkedInJobService.scheduledSyncJob();

    res.json({
      success: true,
      message: 'LinkedIn sync completed',
      data: result,
    });
  } catch (error) {
    logger.error('Error in admin sync', { error });
    res.status(500).json({
      success: false,
      message: 'Error syncing jobs',
      error: error instanceof Error ? error.message : 'Unknown error',
    });
  }
});

/**
 * Admin: Clear cache
 * POST /api/jobs/linkedin/admin/clear-cache
 */
router.post('/admin/clear-cache', authenticateToken, isAdmin, async (req: Request, res: Response) => {
  try {
    linkedInJobService.clearCache();

    res.json({
      success: true,
      message: 'LinkedIn cache cleared',
    });
  } catch (error) {
    logger.error('Error clearing cache', { error });
    res.status(500).json({
      success: false,
      message: 'Error clearing cache',
      error: error instanceof Error ? error.message : 'Unknown error',
    });
  }
});

/**
 * Admin: Cancel ongoing sync
 * POST /api/jobs/linkedin/admin/sync/cancel/:syncId
 */
router.post('/admin/sync/cancel/:syncId', authenticateToken, isAdmin, async (req: Request, res: Response) => {
  try {
    const { syncId } = req.params as { syncId: string };

    if (!syncId) {
      return res.status(400).json({
        success: false,
        message: 'Sync ID is required',
      });
    }

    // Cancel the sync job
    const result = await linkedInJobService.cancelSync(syncId);

    res.json({
      success: true,
      message: 'LinkedIn sync cancelled',
      data: result,
    });
  } catch (error) {
    logger.error('Error cancelling sync', { error });
    res.status(500).json({
      success: false,
      message: 'Error cancelling sync',
      error: error instanceof Error ? error.message : 'Unknown error',
    });
  }
});

/**
 * Admin: Get cache stats
 * GET /api/jobs/linkedin/admin/cache-stats
 */
router.get('/admin/cache-stats', authenticateToken, isAdmin, async (req: Request, res: Response) => {
  try {
    const stats = linkedInJobService.getCacheStats();

    res.json({
      success: true,
      data: stats,
    });
  } catch (error) {
    logger.error('Error getting cache stats', { error });
    res.status(500).json({
      success: false,
      message: 'Error getting cache stats',
    });
  }
});

export default router;
