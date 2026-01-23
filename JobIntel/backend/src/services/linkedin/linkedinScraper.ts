import axios from 'axios';
import * as cheerio from 'cheerio';
import randomUseragent from 'random-useragent';
import { logger } from '../../utils/logger';

// Utility functions
const delay = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

// Cache implementation
class JobCache {
  cache: Map<string, { data: any; timestamp: number }>;
  TTL: number;

  constructor() {
    this.cache = new Map();
    this.TTL = 1000 * 60 * 60; // 1 hour
  }

  set(key: string, value: any) {
    this.cache.set(key, {
      data: value,
      timestamp: Date.now(),
    });
  }

  get(key: string) {
    const item = this.cache.get(key);
    if (!item) return null;
    if (Date.now() - item.timestamp > this.TTL) {
      this.cache.delete(key);
      return null;
    }
    return item.data;
  }

  clear() {
    const now = Date.now();
    for (const [key, value] of this.cache.entries()) {
      if (now - value.timestamp > this.TTL) {
        this.cache.delete(key);
      }
    }
  }
}

const cache = new JobCache();

// Query constructor
interface QueryOptions {
  host?: string;
  keyword?: string;
  location?: string;
  dateSincePosted?: string;
  jobType?: string;
  remoteFilter?: string;
  salary?: string | number;
  experienceLevel?: string;
  sortBy?: string;
  limit?: number;
  page?: number;
  has_verification?: boolean;
  under_10_applicants?: boolean;
}

interface LinkedInJob {
  position: string;
  company: string;
  location: string;
  date: string;
  salary: string;
  jobUrl: string;
  companyLogo: string;
  agoTime: string;
}

class Query {
  host: string;
  keyword: string;
  location: string;
  dateSincePosted: string;
  jobType: string;
  remoteFilter: string;
  salary: string | number;
  experienceLevel: string;
  sortBy: string;
  limit: number;
  page: number;
  has_verification: boolean;
  under_10_applicants: boolean;

  constructor(queryObj: QueryOptions) {
    this.host = queryObj.host || 'www.linkedin.com';
    this.keyword = queryObj.keyword?.trim().replace(/\s+/g, '+') || '';
    this.location = queryObj.location?.trim().replace(/\s+/g, '+') || '';
    this.dateSincePosted = queryObj.dateSincePosted || '';
    this.jobType = queryObj.jobType || '';
    this.remoteFilter = queryObj.remoteFilter || '';
    this.salary = queryObj.salary || '';
    this.experienceLevel = queryObj.experienceLevel || '';
    this.sortBy = queryObj.sortBy || '';
    this.limit = Number(queryObj.limit) || 0;
    this.page = Number(queryObj.page) || 0;
    this.has_verification = queryObj.has_verification || false;
    this.under_10_applicants = queryObj.under_10_applicants || false;
  }

  getCacheKey() {
    return `${this.url(0)}_limit:${this.limit}`;
  }

  getDateSincePosted() {
    const dateRange: { [key: string]: string } = {
      'past month': 'r2592000',
      'past week': 'r604800',
      '24hr': 'r86400',
    };
    return dateRange[this.dateSincePosted.toLowerCase()] || '';
  }

  getExperienceLevel() {
    const experienceRange: { [key: string]: string } = {
      internship: '1',
      'entry level': '2',
      associate: '3',
      senior: '4',
      director: '5',
      executive: '6',
    };
    return experienceRange[this.experienceLevel.toLowerCase()] || '';
  }

  getJobType() {
    const jobTypeRange: { [key: string]: string } = {
      'full time': 'F',
      'full-time': 'F',
      'part time': 'P',
      'part-time': 'P',
      contract: 'C',
      temporary: 'T',
      volunteer: 'V',
      internship: 'I',
    };
    return jobTypeRange[this.jobType.toLowerCase()] || '';
  }

  getRemoteFilter() {
    const remoteFilterRange: { [key: string]: string } = {
      'on-site': '1',
      'on site': '1',
      remote: '2',
      hybrid: '3',
    };
    return remoteFilterRange[this.remoteFilter.toLowerCase()] || '';
  }

  getSalary() {
    const salaryRange: { [key: number]: string } = {
      40000: '1',
      60000: '2',
      80000: '3',
      100000: '4',
      120000: '5',
    };
    return salaryRange[Number(this.salary)] || '';
  }

  getHasVerification() {
    return this.has_verification ? 'true' : 'false';
  }

  getUnder10Applicants() {
    return this.under_10_applicants ? 'true' : 'false';
  }

  getPage() {
    return this.page * 25;
  }

  url(start: number): string {
    let query = `https://${this.host}/jobs-guest/jobs/api/seeMoreJobPostings/search?`;

    const params = new URLSearchParams();

    if (this.keyword) params.append('keywords', this.keyword);
    if (this.location) params.append('location', this.location);
    if (this.getDateSincePosted()) params.append('f_TPR', this.getDateSincePosted());
    if (this.getSalary()) params.append('f_SB2', this.getSalary());
    if (this.getExperienceLevel()) params.append('f_E', this.getExperienceLevel());
    if (this.getRemoteFilter()) params.append('f_WT', this.getRemoteFilter());
    if (this.getJobType()) params.append('f_JT', this.getJobType());
    if (this.getHasVerification()) params.append('f_VJ', this.getHasVerification());
    if (this.getUnder10Applicants()) params.append('f_EA', this.getUnder10Applicants());

    params.append('start', String(start + this.getPage()));

    if (this.sortBy === 'recent') params.append('sortBy', 'DD');
    else if (this.sortBy === 'relevant') params.append('sortBy', 'R');

    return query + params.toString();
  }

  async getJobs(): Promise<LinkedInJob[]> {
    let allJobs: LinkedInJob[] = [];
    let start = 0;
    const BATCH_SIZE = 25;
    let hasMore = true;
    let consecutiveErrors = 0;
    const MAX_CONSECUTIVE_ERRORS = 3;

    try {
      // Check cache first
      const cacheKey = this.getCacheKey();
      const cachedJobs = cache.get(cacheKey);
      if (cachedJobs) {
        logger.info('Returning cached LinkedIn jobs results');
        return cachedJobs;
      }

      while (hasMore) {
        try {
          const jobs = await this.fetchJobBatch(start);

          if (!jobs || jobs.length === 0) {
            hasMore = false;
            break;
          }

          allJobs.push(...jobs);
          logger.info(`Fetched ${jobs.length} jobs from LinkedIn. Total: ${allJobs.length}`);

          if (this.limit && allJobs.length >= this.limit) {
            allJobs = allJobs.slice(0, this.limit);
            break;
          }

          consecutiveErrors = 0;
          start += BATCH_SIZE;

          // Add reasonable delay between requests
          await delay(2000 + Math.random() * 1000);
        } catch (error) {
          consecutiveErrors++;
          logger.warn(`Error fetching batch (attempt ${consecutiveErrors}): ${error}`);

          if (consecutiveErrors >= MAX_CONSECUTIVE_ERRORS) {
            logger.info('Max consecutive errors reached. Stopping.');
            break;
          }

          // Exponential backoff
          await delay(Math.pow(2, consecutiveErrors) * 1000);
        }
      }

      // Cache results if we got any
      if (allJobs.length > 0) {
        cache.set(this.getCacheKey(), allJobs);
      }

      return allJobs;
    } catch (error) {
      logger.error('Fatal error in job fetching:', error);
      throw error;
    }
  }

  async fetchJobBatch(start: number): Promise<LinkedInJob[]> {
    const headers = {
      'User-Agent': randomUseragent.getRandom(),
      Accept: 'application/json, text/javascript, */*; q=0.01',
      'Accept-Language': 'en-US,en;q=0.9',
      'Accept-Encoding': 'gzip, deflate, br',
      Referer: 'https://www.linkedin.com/jobs',
      'X-Requested-With': 'XMLHttpRequest',
      Connection: 'keep-alive',
      'Sec-Fetch-Dest': 'empty',
      'Sec-Fetch-Mode': 'cors',
      'Sec-Fetch-Site': 'same-origin',
      'Cache-Control': 'no-cache',
      Pragma: 'no-cache',
    };

    try {
      const response = await axios.get(this.url(start), {
        headers,
        timeout: 10000,
      });

      return parseJobList(response.data);
    } catch (error: any) {
      if (error.response?.status === 429) {
        throw new Error('Rate limit reached');
      }
      throw error;
    }
  }
}

function parseJobList(jobData: string): LinkedInJob[] {
  try {
    const $ = cheerio.load(jobData);
    const jobs: LinkedInJob[] = [];

    $('li').each((_index, element) => {
      try {
        const $job = $(element);
        const position = $job.find('.base-search-card__title').text().trim();
        const company = $job.find('.base-search-card__subtitle').text().trim();
        const location = $job.find('.job-search-card__location').text().trim();
        const dateElement = $job.find('time');
        const date = dateElement.attr('datetime');
        const salary = $job
          .find('.job-search-card__salary-info')
          .text()
          .trim()
          .replace(/\s+/g, ' ');
        const jobUrl = $job.find('.base-card__full-link').attr('href');
        const companyLogo = $job.find('.artdeco-entity-image').attr('data-delayed-url');
        const agoTime = $job.find('.job-search-card__listdate').text().trim();

        // Only return job if we have at least position and company
        if (!position || !company) {
          return;
        }

        jobs.push({
          position,
          company,
          location,
          date: date || '',
          salary: salary || 'Not specified',
          jobUrl: jobUrl || '',
          companyLogo: companyLogo || '',
          agoTime: agoTime || '',
        });
      } catch (err) {
        logger.warn(`Error parsing job at index: ${err}`);
      }
    });

    return jobs;
  } catch (error) {
    logger.error('Error parsing job list:', error);
    return [];
  }
}

export class LinkedInScraper {
  async query(queryOptions: QueryOptions): Promise<LinkedInJob[]> {
    const query = new Query(queryOptions);
    return query.getJobs();
  }

  async searchJobsWithFilters(options: {
    keyword: string;
    location: string;
    limit: number;
    dateSincePosted?: string;
    jobType?: string;
    remoteFilter?: string;
    salary?: string | number;
    experienceLevel?: string;
    sortBy?: string;
  }): Promise<LinkedInJob[]> {
    return this.query({
      keyword: options.keyword,
      location: options.location,
      limit: options.limit,
      dateSincePosted: options.dateSincePosted,
      jobType: options.jobType,
      remoteFilter: options.remoteFilter,
      salary: options.salary,
      experienceLevel: options.experienceLevel,
      sortBy: options.sortBy,
    });
  }

  clearCache() {
    cache.clear();
  }

  getCacheSize(): number {
    return cache.cache.size;
  }
}

export const linkedInScraper = new LinkedInScraper();
export { LinkedInJob, QueryOptions };
