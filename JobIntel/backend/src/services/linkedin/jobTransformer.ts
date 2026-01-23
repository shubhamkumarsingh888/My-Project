import { LinkedInJob } from './linkedinScraper';
import { logger } from '../../utils/logger';

interface TransformedJob {
  title: string;
  company: string;
  location: {
    city: string;
    country: string;
    address: string;
  };
  description: string;
  salary: {
    min: number;
    max: number;
    currency: string;
  } | null;
  jobUrl: string;
  source: string;
  sourceId: string;
  companyLogo: string;
  postedDate: Date;
  expiryDate: Date;
  skills: string[];
  experience_level: string;
  job_type: string;
  remote: boolean;
}

// PHASE 1: Enhanced skill database for better extraction
const COMPREHENSIVE_SKILLS = {
  'Frontend': ['JavaScript', 'TypeScript', 'React', 'Vue', 'Angular', 'HTML', 'CSS', 'Tailwind', 'Bootstrap'],
  'Backend': ['Node.js', 'Python', 'Java', 'C#', 'PHP', 'Ruby', 'Go', 'Rust', 'Express', 'Django', 'FastAPI', 'Spring'],
  'Database': ['SQL', 'MongoDB', 'PostgreSQL', 'MySQL', 'Redis', 'Firebase', 'DynamoDB', 'Cassandra'],
  'DevOps': ['Docker', 'Kubernetes', 'CI/CD', 'Jenkins', 'GitLab CI', 'GitHub Actions', 'Terraform', 'AWS', 'Azure', 'GCP'],
  'Mobile': ['React Native', 'Flutter', 'Swift', 'Kotlin', 'Android', 'iOS'],
  'Other': ['Git', 'REST API', 'GraphQL', 'Microservices', 'Agile', 'AWS', 'Azure', 'GCP', 'Linux', 'Docker', 'Kubernetes']
};

export class LinkedInJobTransformer {
  /**
   * Transform LinkedIn job to JobIntel format
   */
  transformJob(linkedinJob: LinkedInJob): TransformedJob {
    // Parse salary
    const salaryRange = this.parseSalary(linkedinJob.salary);

    // Extract skills from title (basic)
    const skills = this.extractSkills(linkedinJob.position);

    // Parse location
    const locationParts = linkedinJob.location.split(',').map((s) => s.trim());
    const city = locationParts[0] || '';
    const country = locationParts[locationParts.length - 1] || '';

    // Determine if remote
    const isRemote =
      linkedinJob.location.toLowerCase().includes('remote') ||
      linkedinJob.position.toLowerCase().includes('remote');

    // Extract job ID from URL
    const jobIdMatch = linkedinJob.jobUrl?.match(/\/jobs\/view\/(\d+)/);
    const sourceId = jobIdMatch ? jobIdMatch[1] : this.generateSourceId();

    return {
      title: linkedinJob.position,
      company: linkedinJob.company,
      location: {
        city,
        country,
        address: linkedinJob.location,
      },
      description: `Position: ${linkedinJob.position}\nCompany: ${linkedinJob.company}\n\nPosted: ${linkedinJob.agoTime}\n\nSalary: ${linkedinJob.salary}`,
      salary: salaryRange,
      jobUrl: linkedinJob.jobUrl || '',
      source: 'linkedin',
      sourceId,
      companyLogo: linkedinJob.companyLogo || '',
      postedDate: this.parseDate(linkedinJob.date),
      expiryDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000), // 30 days
      skills,
      experience_level: this.extractExperienceLevel(linkedinJob.position),
      job_type: this.extractJobType(linkedinJob.position),
      remote: isRemote,
    };
  }

  /**
   * Parse salary from string
   */
  private parseSalary(salaryStr: string): { min: number; max: number; currency: string } | null {
    if (!salaryStr || salaryStr === 'Not specified') {
      return null;
    }

    try {
      // Handle formats like "₹8,00,000 - ₹15,00,000 per year"
      const matches = salaryStr.match(/[\d,]+/g);
      if (matches && matches.length >= 2) {
        const min = parseInt(matches[0].replace(/,/g, ''), 10);
        const max = parseInt(matches[1].replace(/,/g, ''), 10);

        let currency = 'INR';
        if (salaryStr.includes('$')) currency = 'USD';
        else if (salaryStr.includes('€')) currency = 'EUR';
        else if (salaryStr.includes('£')) currency = 'GBP';

        return { min, max, currency };
      }

      return null;
    } catch (error) {
      logger.warn('Error parsing salary:', error);
      return null;
    }
  }

  /**
   * Parse date from LinkedIn format
   */
  private parseDate(dateStr: string): Date {
    try {
      if (dateStr && dateStr.includes('-')) {
        return new Date(dateStr);
      }
      return new Date();
    } catch {
      return new Date();
    }
  }

  /**
   * Extract skills from job title and description
   */
  private extractSkills(title: string): string[] {
    const skillPatterns = [
      'JavaScript',
      'TypeScript',
      'React',
      'Node.js',
      'Python',
      'Java',
      'Go',
      'Rust',
      'C++',
      'C#',
      'PHP',
      'Ruby',
      'SQL',
      'MongoDB',
      'PostgreSQL',
      'AWS',
      'Azure',
      'GCP',
      'Docker',
      'Kubernetes',
      'Git',
      'REST API',
      'GraphQL',
      'Vue',
      'Angular',
      'Express',
      'Django',
      'FastAPI',
      'Spring',
      'Microservices',
      'REST',
      'Agile',
      'CI/CD',
    ];

    return skillPatterns.filter((skill) => title.toLowerCase().includes(skill.toLowerCase()));
  }

  /**
   * Extract experience level from title
   */
  private extractExperienceLevel(title: string): string {
    const titleLower = title.toLowerCase();

    if (titleLower.includes('intern')) return 'internship';
    if (titleLower.includes('junior') || titleLower.includes('entry') || titleLower.includes('graduate'))
      return 'entry level';
    if (titleLower.includes('mid') || titleLower.includes('associate')) return 'associate';
    if (titleLower.includes('senior') || titleLower.includes('lead')) return 'senior';
    if (titleLower.includes('manager') || titleLower.includes('director')) return 'director';
    if (titleLower.includes('executive') || titleLower.includes('vp') || titleLower.includes('head'))
      return 'executive';

    return 'entry level';
  }

  /**
   * Extract job type from title
   */
  private extractJobType(title: string): string {
    const titleLower = title.toLowerCase();

    if (titleLower.includes('contract')) return 'contract';
    if (titleLower.includes('temporary')) return 'temporary';
    if (titleLower.includes('part-time') || titleLower.includes('part time')) return 'part-time';
    if (titleLower.includes('intern')) return 'internship';

    return 'full-time';
  }

  /**
   * Generate unique source ID if not available
   */
  private generateSourceId(): string {
    return `linkedin_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }
}

// ============================================
// PHASE 1: NEW EXTRACTION FUNCTIONS
// ============================================

/**
 * Extract experience level from job description and title
 */
export function extractExperienceLevel(title: string, description: string = ''): string {
  const text = (title + ' ' + description).toLowerCase();
  
  if (text.includes('fresher') || text.includes('entry level') || text.includes('entry-level')) {
    return 'Entry Level';
  }
  if (text.includes('senior') || text.match(/\b(7\+|8\+|9\+|10\+)/)) {
    return 'Senior';
  }
  if (text.includes('mid-level') || text.includes('mid level') || text.includes('3') || text.includes('4') || text.includes('5') || text.includes('6')) {
    return 'Mid-Level';
  }
  if (text.includes('junior') || text.includes('1') || text.includes('2')) {
    return 'Junior';
  }
  if (text.includes('lead') || text.includes('manager') || text.includes('director')) {
    return 'Senior';
  }
  
  return 'Not Specified';
}

/**
 * Extract salary range from description
 */
export function extractSalaryRange(ctcText: string): { min: number; max: number; currency: string } | null {
  if (!ctcText) return null;
  
  try {
    // Handle formats like "₹8,00,000 - ₹15,00,000", "$60000-$80000"
    const salaryRegex = /[\$₹€£]?\s*(\d{1,3}(?:,\d{3})*|\d+)\s*(?:-|to)\s*[\$₹€£]?\s*(\d{1,3}(?:,\d{3})*|\d+)/i;
    const match = ctcText.match(salaryRegex);
    
    if (match) {
      const min = parseInt(match[1].replace(/,/g, ''));
      const max = parseInt(match[2].replace(/,/g, ''));
      
      let currency = 'INR';
      if (ctcText.includes('$')) currency = 'USD';
      else if (ctcText.includes('€')) currency = 'EUR';
      else if (ctcText.includes('£')) currency = 'GBP';
      
      return { min, max, currency };
    }
    
    return null;
  } catch (error) {
    logger.warn('Error extracting salary range:', error);
    return null;
  }
}

/**
 * Extract remote work type (true=remote, 'hybrid'=hybrid, false=onsite)
 */
export function extractRemoteType(description: string): string | boolean {
  const text = (description || '').toLowerCase();
  
  if (text.includes('remote')) return true;
  if (text.includes('hybrid') || text.includes('work from home') && text.includes('office')) return 'hybrid';
  if (text.includes('on-site') || text.includes('onsite') || text.includes('office')) return false;
  
  return false;
}

/**
 * Normalize and map skill names to canonical form
 */
export function normalizeSkills(skills: string[]): string[] {
  const skillMap: Record<string, string> = {
    'js': 'JavaScript',
    'javascript': 'JavaScript',
    'ts': 'TypeScript',
    'typescript': 'TypeScript',
    'react': 'React',
    'reactjs': 'React',
    'vue': 'Vue.js',
    'vuejs': 'Vue.js',
    'angular': 'Angular',
    'node': 'Node.js',
    'nodejs': 'Node.js',
    'express': 'Express.js',
    'expressjs': 'Express.js',
    'python': 'Python',
    'java': 'Java',
    'cpp': 'C++',
    'c++': 'C++',
    'csharp': 'C#',
    'c#': 'C#',
    'php': 'PHP',
    'ruby': 'Ruby',
    'go': 'Go',
    'rust': 'Rust',
    'sql': 'SQL',
    'mongodb': 'MongoDB',
    'mongo': 'MongoDB',
    'postgres': 'PostgreSQL',
    'postgresql': 'PostgreSQL',
    'mysql': 'MySQL',
    'redis': 'Redis',
    'docker': 'Docker',
    'kubernetes': 'Kubernetes',
    'k8s': 'Kubernetes',
    'aws': 'AWS',
    'gcp': 'Google Cloud',
    'azure': 'Microsoft Azure',
    'rest': 'REST API',
    'restapi': 'REST API',
    'graphql': 'GraphQL',
    'git': 'Git',
    'github': 'GitHub',
    'gitlab': 'GitLab',
    'jenkins': 'Jenkins',
    'ci/cd': 'CI/CD',
    'microservices': 'Microservices',
    'agile': 'Agile',
    'scrum': 'Scrum',
    'linux': 'Linux',
    'html': 'HTML',
    'css': 'CSS',
    'scss': 'SCSS',
    'sass': 'SASS',
    'tailwind': 'Tailwind CSS',
    'bootstrap': 'Bootstrap',
    'junit': 'JUnit',
    'jest': 'Jest',
    'vitest': 'Vitest'
  };
  
  return skills.map(skill => {
    const lower = skill.toLowerCase().trim();
    return skillMap[lower] || skill;
  }).filter((skill, index, self) => self.indexOf(skill) === index); // Remove duplicates
}

/**
 * Extract skills from job description more comprehensively
 */
export function extractSkillsFromDescription(description: string, title: string): string[] {
  const text = (description + ' ' + title).toLowerCase();
  const foundSkills = new Set<string>();
  
  // Iterate through all skills and check if they appear in text
  Object.values(COMPREHENSIVE_SKILLS).forEach(categorySkills => {
    categorySkills.forEach(skill => {
      const skillLower = skill.toLowerCase();
      // Use word boundary to avoid matching parts of words
      if (text.includes(skillLower) || text.match(new RegExp(`\\b${skillLower}\\b`))) {
        foundSkills.add(skill);
      }
    });
  });
  
  return Array.from(foundSkills);
}

/**
 * Create matching data structure for quick lookup
 */
export function createMatchingData(job: any): {
  normalized_skills: string[];
  skill_count: number;
  salary_range: [number, number];
  location_normalized: string;
  remote_type: string;
  experience_level: string;
} {
  const extractedSkills = job.extracted_skills || [];
  const salary = job.salary || {};
  
  return {
    normalized_skills: normalizeSkills(extractedSkills),
    skill_count: extractedSkills.length,
    salary_range: salary.min && salary.max ? [salary.min, salary.max] : [0, 0],
    location_normalized: (job.location || 'India').toLowerCase(),
    remote_type: typeof job.remote === 'boolean' ? (job.remote ? 'remote' : 'onsite') : (job.remote || 'onsite'),
    experience_level: job.experience_level || 'Not Specified'
  };
}

/**
 * Enhanced transform function with all Phase 1 features
 */
export function transformLinkedInJobWithEnhancements(linkedinJob: LinkedInJob, rawDescription?: string): any {
  const transformer = new LinkedInJobTransformer();
  const baseTransformed = transformer.transformJob(linkedinJob);
  
  const description = rawDescription || baseTransformed.description;
  
  // Extract additional fields
  const extractedSkills = extractSkillsFromDescription(description, baseTransformed.title);
  const salaryData = extractSalaryRange(linkedinJob.salary);
  const experienceLevel = extractExperienceLevel(baseTransformed.title, description);
  const remote = extractRemoteType(description);
  
  // Create matching data
  const matchingData = createMatchingData({
    extracted_skills: extractedSkills,
    salary: salaryData,
    location: baseTransformed.location.address,
    remote,
    experience_level: experienceLevel
  });
  
  return {
    // Base fields
    source: 'linkedin',
    title: baseTransformed.title,
    location: baseTransformed.location.address,
    country: baseTransformed.location.country,
    description: description,
    requirements: [],
    responsibilities: [],
    applyUrl: baseTransformed.jobUrl,
    externalId: baseTransformed.sourceId,
    status: 'published',
    
    // PHASE 1 ENHANCEMENTS
    extracted_skills: extractedSkills,
    salary: salaryData ? {
      min: salaryData.min,
      max: salaryData.max,
      currency: salaryData.currency,
      posted_salary: linkedinJob.salary
    } : undefined,
    experience_level: experienceLevel,
    remote: remote,
    linkedinMetadata: {
      jobId: baseTransformed.sourceId,
      postedTime: linkedinJob.agoTime || 'Unknown',
      companyName: baseTransformed.company,
      companyLogo: baseTransformed.companyLogo
    },
    matchingData: matchingData,
    minimumExperience: extractMinExperienceYears(experienceLevel),
    
    parsedAt: new Date()
  };
}

/**
 * Extract minimum years of experience from level string
 */
export function extractMinExperienceYears(experienceLevel: string): number {
  const level = experienceLevel.toLowerCase();
  
  if (level.includes('fresher') || level.includes('entry')) return 0;
  if (level.includes('junior')) return 1;
  if (level.includes('mid')) return 3;
  if (level.includes('senior')) return 5;
  if (level.includes('lead') || level.includes('manager')) return 7;
  
  return 0;
}

export const linkedInTransformer = new LinkedInJobTransformer();
export { TransformedJob };
