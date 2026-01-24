import { linkedInScraper, QueryOptions, LinkedInJob } from './linkedinScraper';
import { linkedInTransformer } from './jobTransformer';
import { Job } from '../../models/Job';
import { Company } from '../../models/Company';
import { logger } from '../../utils/logger';

interface JobSearchQuery extends QueryOptions {
  saveToDatabase?: boolean;
}

export class LinkedInJobService {
  /**
   * Fetch and sync jobs from LinkedIn
   */
  async searchAndSyncJobs(query: JobSearchQuery) {
    try {
      logger.info('Starting LinkedIn job search', { query });

      // Step 1: Fetch from LinkedIn
      const linkedinJobs = await linkedInScraper.query({
        keyword: query.keyword,
        location: query.location || 'India',
        dateSincePosted: query.dateSincePosted,
        jobType: query.jobType,
        remoteFilter: query.remoteFilter,
        salary: query.salary,
        experienceLevel: query.experienceLevel,
        sortBy: query.sortBy,
        limit: query.limit || 25,
        page: query.page || 0,
        has_verification: query.has_verification,
        under_10_applicants: query.under_10_applicants,
      });

      logger.info(`Fetched ${linkedinJobs.length} jobs from LinkedIn`);

      // Step 2: Transform jobs
      const transformedJobs = linkedinJobs.map((job) => linkedInTransformer.transformJob(job));

      // Step 3: Save to database if enabled
      if (query.saveToDatabase !== false) {
        const savedJobs = await this.saveJobsToDB(transformedJobs);
        logger.info(`Saved ${savedJobs.length} jobs to database`);

        return {
          total: linkedinJobs.length,
          saved: savedJobs.length,
          jobs: savedJobs,
          source: 'linkedin',
        };
      }

      return {
        total: linkedinJobs.length,
        saved: 0,
        jobs: transformedJobs,
        source: 'linkedin',
      };
    } catch (error) {
      logger.error('Error in searchAndSyncJobs', { error });
      throw error;
    }
  }

  /**
   * Save jobs to MongoDB with deduplication
   */
  private async saveJobsToDB(jobs: any[]) {
    const savedJobs = [];

    for (const jobData of jobs) {
      try {
        // Check if job already exists
        const existingJob = await Job.findOne({
          sourceId: jobData.sourceId,
          source: 'linkedin',
        });

        if (existingJob) {
          // Update existing job
          await Job.findByIdAndUpdate(existingJob._id, {
            ...jobData,
            updatedAt: new Date(),
          });
          savedJobs.push(existingJob);
          logger.info(`Updated existing job: ${jobData.title}`);
          continue;
        }

        // Step 1: Ensure company exists
        let company = await Company.findOne({ name: jobData.company });

        if (!company) {
          company = new Company({
            name: jobData.company,
            metadata: {
              logo: jobData.companyLogo,
              jobCount: 1,
            },
          });
          await company.save();
          logger.info(`Created new company: ${jobData.company}`);
        } else {
          // Update job count in metadata
          if (!company.metadata) company.metadata = {};
          company.metadata.jobCount = (company.metadata.jobCount || 0) + 1;
          await company.save();
        }

        // Step 2: Create job record
        const newJob = new Job({
          ...jobData,
          companyId: company._id,
        });

        await newJob.save();
        savedJobs.push(newJob);
        logger.info(`Created new job: ${jobData.title}`);
      } catch (error) {
        logger.warn(`Error saving job "${jobData.title}": ${error}`);
      }
    }

    return savedJobs;
  }

  /**
   * Fetch existing LinkedIn jobs from database
   */
  async getLinkedInJobsFromDB(filters: any = {}) {
    try {
      const defaultFilters = { source: 'linkedin' };
      const query = { ...defaultFilters, ...filters };

      const jobs = await Job.find(query)
        .populate('companyId')
        .sort({ postedDate: -1 })
        .lean();

      return jobs;
    } catch (error) {
      logger.error('Error fetching LinkedIn jobs from DB:', error);
      throw error;
    }
  }

  /**
   * Search LinkedIn jobs with filters
   */
  async searchLinkedInJobsWithFilters(filters: any = {}) {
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
      } = filters;

      if (!keyword) {
        throw new Error('Keyword is required');
      }

      const query: QueryOptions = {
        keyword,
        location,
        dateSincePosted,
        jobType,
        remoteFilter,
        salary,
        experienceLevel,
        sortBy,
        limit,
        page,
        has_verification,
        under_10_applicants,
      };

      const result = await this.searchAndSyncJobs(query);
      return result;
    } catch (error) {
      logger.error('Error in searchLinkedInJobsWithFilters:', error);
      throw error;
    }
  }

  /**
   * Scheduled job to sync LinkedIn jobs every 6 hours
   */
  async scheduledSyncJob() {
    try {
      logger.info('Running scheduled LinkedIn job sync');

      const queries: QueryOptions[] = [
        {
          keyword: 'JavaScript Developer',
          location: 'India',
          limit: 50,
        },
        {
          keyword: 'React Developer',
          location: 'India',
          limit: 50,
        },
        {
          keyword: 'Node.js Developer',
          location: 'India',
          limit: 50,
        },
        {
          keyword: 'Full Stack Developer',
          location: 'India',
          limit: 50,
        },
        {
          keyword: 'Python Developer',
          location: 'India',
          limit: 50,
        },
      ];

      let totalFetched = 0;
      let totalSaved = 0;

      for (const q of queries) {
        try {
          const result = await this.searchAndSyncJobs(q);
          totalFetched += result.total;
          totalSaved += result.saved;
        } catch (error) {
          logger.warn(`Error in scheduled sync for query: ${q.keyword}`, { error });
        }
      }

      logger.info(`Scheduled sync completed. Fetched: ${totalFetched}, Saved: ${totalSaved}`);
      return {
        totalFetched,
        totalSaved,
        timestamp: new Date(),
      };
    } catch (error) {
      logger.error('Error in scheduled sync job', { error });
      throw error;
    }
  }

  /**
   * Clear LinkedIn cache
   */
  clearCache() {
    linkedInScraper.clearCache();
    logger.info('LinkedIn cache cleared');
  }

  /**
   * Cancel an ongoing sync
   */
  async cancelSync(syncId: string) {
    try {
      logger.info(`Cancelling sync: ${syncId}`);
      
      // Note: In a production system, you would track active syncs and cancel them
      // For now, we'll log the cancellation request
      logger.info(`Sync ${syncId} cancellation requested`);
      
      return {
        success: true,
        message: `Sync ${syncId} cancellation has been requested`,
        timestamp: new Date(),
      };
    } catch (error) {
      logger.error('Error cancelling sync', { error, syncId });
      throw error;
    }
  }

  /**
   * Get cache statistics
   */
  getCacheStats() {
    return {
      cacheSize: linkedInScraper.getCacheSize(),
    };
  }
}

export const linkedInJobService = new LinkedInJobService();
