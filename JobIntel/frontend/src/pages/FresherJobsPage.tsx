import React, { useState, useEffect, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  AlertCircle,
  Briefcase,
  MapPin,
  Clock,
  Zap,
  Search,
  Filter,
  ChevronLeft,
  ChevronRight,
  Lock,
  DollarSign,
  Loader2,
  ExternalLink,
} from 'lucide-react';
import { useAuthStore } from '@/store/authStore';
import { useAnalytics } from '@/hooks/useAnalytics';
import { AuthRequiredModal } from '@/components/AuthRequiredModal';
import JobApplyBlocker from '@/components/JobApplyBlocker';

interface Job {
  id: string;
  title: string;
  company: {
    id: string;
    name: string;
    logo?: string;
    description: string;
    website: string;
    industry: string;
  };
  location: string;
  isRemote: boolean;
  type: 'full-time' | 'part-time' | 'contract' | 'internship' | 'freelance';
  experienceLevel: 'fresher' | 'junior' | 'mid' | 'senior' | 'lead';
  experienceRange?: { min: number; max: number };
  salary?: {
    min: number;
    max: number;
    currency: string;
    period: 'yearly' | 'monthly' | 'hourly';
  };
  description: string;
  requirements: string[];
  skills: string[];
  batch?: number[];
  applyLink: string;
  postedAt: string;
  status: string;
}

export const FresherJobsPage: React.FC = () => {
  const navigate = useNavigate();
  const { user, isAuthenticated } = useAuthStore();
  const { trackClick } = useAnalytics();

  const [fresherJobs, setFresherJobs] = useState<Job[]>([]);
  const [loadingJobs, setLoadingJobs] = useState(true);
  const [backendError, setBackendError] = useState<string | null>(null);

  // Filters
  const [searchQuery, setSearchQuery] = useState('');
  const [locationFilter, setLocationFilter] = useState('India');
  const [typeFilter, setTypeFilter] = useState('');
  const [batchFilters, setBatchFilters] = useState<number[]>([]);
  const [companyFilters, setCompanyFilters] = useState<string[]>([]);
  const [remoteOnly, setRemoteOnly] = useState(false);
  const [sortBy, setSortBy] = useState<'date' | 'salary' | 'relevance'>('date');
  const [showFilters, setShowFilters] = useState(false);
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [selectedJobForAuth, setSelectedJobForAuth] = useState<{ id: string; title: string } | null>(null);
  const [currentPage, setCurrentPage] = useState(1);
  const jobsPerPage = 30;

  const backendBase = import.meta.env.VITE_API_URL || '';

  // Fetch fresher jobs from backend
  const fetchFresherJobs = async () => {
    setLoadingJobs(true);
    setBackendError(null);
    try {
      const base = backendBase ? backendBase.replace(/\/$/, '') : '';
      const url = base ? `${base}/api/jobs?limit=2000` : '/api/jobs?limit=2000';

      const response = await fetch(url, { cache: 'no-store' });
      if (response.ok) {
        try {
          const allJobs = await response.json();
          console.debug('All jobs fetched:', allJobs.length);

          // Filter for fresher jobs: either by batch (2025/2026) OR by keywords in title/description
          const currentYear = new Date().getFullYear();
          
          // Comprehensive list of fresher job keywords
          const fresherKeywords = [
            'fresher',
            'trainee',
            'intern',
            'internship',
            'graduate',
            'new hiring',
            'analyst',
            'developer',
            'engineer',
            'executive',
            'associate',
            'junior',
            'entry level',
            'entry-level',
            'beginner',
            'no experience',
            'freshers welcome',
            'recent graduate',
            'campus hire',
            'campus recruitment',
            'recruitment drive',
            'management trainee',
            'apprentice',
            'probation',
            'trainee program',
            'graduate program',
            'first job',
            'newly passed out',
            'fresh graduate',
            'fresher developer',
            'fresher engineer',
            'junior developer',
            'junior engineer',
            'ramp up',
            'kickstart',
            'get started',
            'onboard',
          ];
          
          const isFresherJob = (job: any): boolean => {
            const titleLower = (job.title || '').toLowerCase();
            const descriptionLower = (job.description || '').toLowerCase();
            const descriptionTextLower = descriptionLower + ' ' + (job.meta?.description || '').toLowerCase();
            
            // Check if any fresher keyword is in title or description
            return fresherKeywords.some(keyword => 
              titleLower.includes(keyword) || 
              descriptionTextLower.includes(keyword)
            );
          };
          
          const fresherOnlyJobs = allJobs
            .filter((job: any) => {
              // Check if it has batch metadata matching 2025 or 2026
              const hasFresherBatch = job.meta?.batch && job.meta.batch.length > 0 && 
                job.meta.batch.some((b: any) => {
                  const batchYear = parseInt(String(b));
                  return batchYear === currentYear || batchYear === currentYear - 1;
                });
              
              // Check if the job matches fresher keywords
              const matchesFresherKeywords = isFresherJob(job);
              
              return hasFresherBatch || matchesFresherKeywords;
            })
            .map((bj: any) => {
              // Get company name with fallbacks
              let companyName = bj.meta?.company || bj.meta?.rawData?.employer_name || bj.company?.name;
              
              // If still not found, try to extract from description
              if (!companyName || companyName === 'Company' || companyName === 'Unknown') {
                companyName = extractCompanyFromDescription(bj.description, bj.title);
              }
              
              return {
              id: bj._id,
              title: bj.title,
              company: {
                id: bj.companyId || 'unknown',
                name: companyName || 'Unknown Company',
                logo: bj.meta?.rawData?.employer_logo || undefined,
                description: '',
                website: bj.meta?.rawData?.employer_website || '',
                industry: 'Technology',
              },
              location: bj.meta?.location || bj.location || 'Remote',
              isRemote: bj.meta?.isRemote ?? false,
              type: bj.type || bj.employmentType || 'full-time',
              experienceLevel: 'fresher',
              experienceRange: { min: 0, max: 2 },
              salary: bj.meta?.salary ? parseSalaryString(bj.meta.salary) : (bj.salary ? { min: bj.salary.min, max: bj.salary.max, currency: bj.salary.currency || 'INR', period: 'yearly' } : undefined),
              description: bj.description,
              requirements: [],
              skills: bj.meta?.techStack || bj.extracted_skills || [],
              batch: bj.meta?.batch || bj.batch,
              applyLink: bj.meta?.applyLink || bj.applyUrl || '#',
              postedAt: bj.createdAt,
              status: bj.status || 'active',
            };
            });

          setFresherJobs(fresherOnlyJobs);
          console.debug('Fresher jobs filtered:', fresherOnlyJobs.length);
        } catch (jsonErr) {
          setFresherJobs([]);
          setBackendError('Invalid JSON from backend');
        }
      } else {
        setFresherJobs([]);
        setBackendError(`Status ${response.status}`);
      }
    } catch (err: any) {
      setFresherJobs([]);
      setBackendError(err?.message || String(err));
    } finally {
      setLoadingJobs(false);
    }
  };

  useEffect(() => {
    fetchFresherJobs();
    // Refresh every 15 seconds for real-time updates
    const interval = setInterval(fetchFresherJobs, 15000);
    return () => clearInterval(interval);
  }, []);

  // Extract company name from description if not found in meta
  const extractCompanyFromDescription = (description: string, title: string): string => {
    if (!description) return 'Unknown Company';
    
    // Look for "Company:" or "company:" patterns
    const companyMatch = description.match(/Company:\s*([^\n]+)/i) || 
                         description.match(/at\s+([A-Z][A-Za-z\s&,.-]{2,50})\s*(for|to|.|$)/i) ||
                         description.match(/by\s+([A-Z][A-Za-z\s&,.-]{2,50})\s*(for|to|.|$)/i);
    
    if (companyMatch && companyMatch[1]) {
      return companyMatch[1].trim().split(/\s{2,}|,/)[0]; // Take first part before multiple spaces or comma
    }
    
    return 'Unknown Company';
  };

  // Parse salary string
  const parseSalaryString = (s?: string) => {
    if (!s) return undefined;
    try {
      const raw = String(s);
      const cleaned = raw.replace(/,/g, '').replace(/₹|Rs\.?/gi, '').trim().toLowerCase();
      const numM = cleaned.match(/([0-9]+(?:\.[0-9]+)?)/);
      if (!numM) return undefined;
      const n = parseFloat(numM[1]);

      if (/lpa|lakh|lac|lacs|per annum|per year/i.test(raw)) {
        const val = Math.round(n * 100000);
        return { min: val, max: val, currency: 'INR', period: 'yearly' as const };
      }
      if (/per month|monthly|pm/i.test(raw)) {
        const val = Math.round(n * 1000);
        return { min: val, max: val, currency: 'INR', period: 'monthly' as const };
      }
      if (/per hour|hourly|hr/i.test(raw)) {
        return { min: n, max: n, currency: 'INR', period: 'hourly' as const };
      }
      if (n < 1000) {
        const val = Math.round(n * 100000);
        return { min: val, max: val, currency: 'INR', period: 'yearly' as const };
      }
      return { min: Math.round(n), max: Math.round(n), currency: 'INR', period: 'yearly' as const };
    } catch (e) {
      return undefined;
    }
  };

  // Filter jobs
  const filteredJobs = useMemo(() => {
    let jobs = [...fresherJobs];

    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      jobs = jobs.filter(
        (job) =>
          job.title.toLowerCase().includes(query) ||
          job.company.name.toLowerCase().includes(query) ||
          job.skills.some((skill) => skill.toLowerCase().includes(query))
      );
    }

    if (locationFilter) {
      jobs = jobs.filter((job) =>
        job.location.toLowerCase().includes(locationFilter.toLowerCase())
      );
    }

    if (typeFilter) {
      jobs = jobs.filter((job) => job.type === typeFilter);
    }

    if (batchFilters.length > 0) {
      jobs = jobs.filter((job) => {
        if (!job.batch || job.batch.length === 0) return false;
        return batchFilters.some((batch) => job.batch?.includes(batch));
      });
    }

    if (companyFilters.length > 0) {
      jobs = jobs.filter((job) =>
        companyFilters.some((company) =>
          job.company.name.toLowerCase().includes(company.toLowerCase())
        )
      );
    }

    if (remoteOnly) {
      jobs = jobs.filter((job) => job.isRemote);
    }

    // Sort
    if (sortBy === 'date') {
      jobs.sort((a, b) => new Date(b.postedAt).getTime() - new Date(a.postedAt).getTime());
    } else if (sortBy === 'salary') {
      jobs.sort((a, b) => (b.salary?.max || 0) - (a.salary?.max || 0));
    }

    return jobs;
  }, [
    searchQuery,
    locationFilter,
    typeFilter,
    batchFilters,
    companyFilters,
    remoteOnly,
    sortBy,
    fresherJobs,
  ]);

  // Get unique values for filters
  const uniqueCompanies = useMemo(
    () => Array.from(new Set(fresherJobs.map((job) => job.company.name))).sort(),
    [fresherJobs]
  );

  const uniqueBatches = useMemo(
    () =>
      Array.from(
        new Set(fresherJobs.flatMap((job) => job.batch || []))
      )
        .map(Number)
        .sort((a, b) => b - a),
    [fresherJobs]
  );

  const uniqueLocations = useMemo(
    () => Array.from(new Set(fresherJobs.map((job) => job.location))).sort(),
    [fresherJobs]
  );

  // Pagination
  const totalPages = Math.ceil(filteredJobs.length / jobsPerPage);
  const startIndex = (currentPage - 1) * jobsPerPage;
  const currentJobs = filteredJobs.slice(startIndex, startIndex + jobsPerPage);

  const handleFilterChange = () => {
    setCurrentPage(1);
  };

  const clearFilters = () => {
    setSearchQuery('');
    setLocationFilter('India');
    setTypeFilter('');
    setBatchFilters([]);
    setCompanyFilters([]);
    setRemoteOnly(false);
    setCurrentPage(1);
  };

  const hasActiveFilters =
    searchQuery || (locationFilter && locationFilter !== 'India') || typeFilter || batchFilters.length > 0 || companyFilters.length > 0 || remoteOnly;

  const formatSalary = (job: Job) => {
    if (!job.salary) return null;
    const { min, max, currency, period } = job.salary;
    const formatNum = (n: number) => {
      if (currency === 'INR') {
        if (n >= 10000000) return `${(n / 10000000).toFixed(1)}Cr`;
        if (n >= 100000) return `${(n / 100000).toFixed(1)}L`;
        return `${(n / 1000).toFixed(0)}K`;
      }
      if (n >= 1000000) return `${(n / 1000000).toFixed(1)}M`;
      if (n >= 1000) return `${(n / 1000).toFixed(0)}K`;
      return n.toString();
    };
    return `${currency === 'INR' ? '₹' : '$'}${formatNum(min)} - ${formatNum(max)}/${period === 'yearly' ? 'yr' : period === 'monthly' ? 'mo' : 'hr'}`;
  };

  const handleApplyClick = (job: Job) => {
    if (!isAuthenticated) {
      setSelectedJobForAuth({ id: job.id, title: job.title });
      setAuthModalOpen(true);
      return;
    }

    // Track click and open apply link - JobApplyBlocker handles premium lock UI
    trackClick('job_apply', { jobId: job.id, jobTitle: job.title });
    window.open(job.applyLink, '_blank');
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Page Header */}
      <div className="bg-gradient-to-r from-blue-50 to-purple-50 border-b-2 border-blue-200 px-4 py-8">
        <div className="container mx-auto">
          <div className="flex items-center gap-3 mb-2">
            <Zap className="h-8 w-8 text-blue-600" />
            <h1 className="text-4xl font-bold text-gray-900">Fresher Jobs</h1>
          </div>
          <p className="text-gray-600 text-lg">
            Exclusive job opportunities for freshers (Batch {new Date().getFullYear()} & {new Date().getFullYear() - 1})
          </p>
          <p className="text-sm text-gray-500 mt-2">
            {filteredJobs.length} matching jobs • Real-time updates from MongoDB
          </p>
        </div>
      </div>

      {/* Search and Filters */}
      <div className="bg-card border-b border-border sticky top-0 z-40 py-4">
        <div className="container mx-auto px-4">
          <div className="flex flex-col md:flex-row gap-4 mb-4">
            {/* Search */}
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                placeholder="Search jobs, skills, companies..."
                value={searchQuery}
                onChange={(e) => {
                  setSearchQuery(e.target.value);
                  handleFilterChange();
                }}
                className="pl-9"
              />
            </div>

            {/* Sort */}
            <Select value={sortBy} onValueChange={(v) => setSortBy(v as typeof sortBy)}>
              <SelectTrigger className="w-full md:w-48">
                <SelectValue placeholder="Sort by..." />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="date">Latest First</SelectItem>
                <SelectItem value="salary">Highest Salary</SelectItem>
              </SelectContent>
            </Select>

            {/* Toggle Filters */}
            <Button
              variant="outline"
              onClick={() => setShowFilters(!showFilters)}
              className="gap-2"
            >
              <Filter className="h-4 w-4" />
              Filters
            </Button>
          </div>

          {/* Filter Panel */}
          {showFilters && (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 p-4 bg-muted rounded-lg mb-4">
              {/* Location Filter */}
              <div>
                <label className="text-sm font-medium block mb-2">Location</label>
                <Select value={locationFilter} onValueChange={(v) => {
                  setLocationFilter(v);
                  handleFilterChange();
                }}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select Location" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="India">India</SelectItem>
                    {uniqueLocations.filter(loc => loc.toLowerCase() !== 'india').map((loc) => (
                      <SelectItem key={loc} value={loc}>
                        {loc}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              {/* Job Type Filter */}
              <div>
                <label className="text-sm font-medium block mb-2">Job Type</label>
                <Select value={typeFilter || 'all'} onValueChange={(v) => {
                  setTypeFilter(v === 'all' ? '' : v);
                  handleFilterChange();
                }}>
                  <SelectTrigger>
                    <SelectValue placeholder="All Types" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Types</SelectItem>
                    <SelectItem value="full-time">Full-time</SelectItem>
                    <SelectItem value="part-time">Part-time</SelectItem>
                    <SelectItem value="contract">Contract</SelectItem>
                    <SelectItem value="internship">Internship</SelectItem>
                    <SelectItem value="freelance">Freelance</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              {/* Batch Filter */}
              <div>
                <label className="text-sm font-medium block mb-2">Batch Year</label>
                <Select
                  value={batchFilters.length === 1 ? String(batchFilters[0]) : 'all'}
                  onValueChange={(v) => {
                    if (v === 'all') {
                      setBatchFilters([]);
                    } else {
                      setBatchFilters([parseInt(v)]);
                    }
                    handleFilterChange();
                  }}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="All Batches" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Batches</SelectItem>
                    {uniqueBatches.map((batch) => (
                      <SelectItem key={batch} value={String(batch)}>
                        Batch {batch}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              {/* Company Filter */}
              <div>
                <label className="text-sm font-medium block mb-2">Company</label>
                <Select
                  value={companyFilters.length === 1 ? companyFilters[0] : 'all'}
                  onValueChange={(v) => {
                    if (v === 'all') {
                      setCompanyFilters([]);
                    } else {
                      setCompanyFilters([v]);
                    }
                    handleFilterChange();
                  }}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="All Companies" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Companies</SelectItem>
                    {uniqueCompanies.map((company) => (
                      <SelectItem key={company} value={company}>
                        {company}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              {/* Remote Filter */}
              <div className="flex items-end">
                <Button
                  variant={remoteOnly ? 'default' : 'outline'}
                  onClick={() => {
                    setRemoteOnly(!remoteOnly);
                    handleFilterChange();
                  }}
                  className="w-full"
                >
                  {remoteOnly ? '✓ Remote Only' : 'Remote Only'}
                </Button>
              </div>

              {/* Clear Filters */}
              {hasActiveFilters && (
                <div className="flex items-end">
                  <Button
                    variant="ghost"
                    onClick={clearFilters}
                    className="w-full"
                  >
                    Clear Filters
                  </Button>
                </div>
              )}
            </div>
          )}

          {/* Active Filters Display */}
          {hasActiveFilters && (
            <div className="flex flex-wrap gap-2 mb-4">
              {searchQuery && (
                <Badge variant="secondary">
                  Search: {searchQuery}
                  <button
                    onClick={() => {
                      setSearchQuery('');
                      handleFilterChange();
                    }}
                    className="ml-2"
                  >
                    ✕
                  </button>
                </Badge>
              )}
              {locationFilter && (
                <Badge variant="secondary">
                  Location: {locationFilter}
                  <button
                    onClick={() => {
                      setLocationFilter('');
                      handleFilterChange();
                    }}
                    className="ml-2"
                  >
                    ✕
                  </button>
                </Badge>
              )}
              {typeFilter && (
                <Badge variant="secondary">
                  Type: {typeFilter}
                  <button
                    onClick={() => {
                      setTypeFilter('');
                      handleFilterChange();
                    }}
                    className="ml-2"
                  >
                    ✕
                  </button>
                </Badge>
              )}
              {batchFilters.length > 0 && (
                <Badge variant="secondary">
                  Batch: {batchFilters.join(', ')}
                  <button
                    onClick={() => {
                      setBatchFilters([]);
                      handleFilterChange();
                    }}
                    className="ml-2"
                  >
                    ✕
                  </button>
                </Badge>
              )}
              {companyFilters.length > 0 && (
                <Badge variant="secondary">
                  Company: {companyFilters.join(', ')}
                  <button
                    onClick={() => {
                      setCompanyFilters([]);
                      handleFilterChange();
                    }}
                    className="ml-2"
                  >
                    ✕
                  </button>
                </Badge>
              )}
              {remoteOnly && (
                <Badge variant="secondary">
                  Remote Only
                  <button
                    onClick={() => {
                      setRemoteOnly(false);
                      handleFilterChange();
                    }}
                    className="ml-2"
                  >
                    ✕
                  </button>
                </Badge>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Error Message */}
      {backendError && (
        <div className="container mx-auto px-4 py-4">
          <div className="bg-red-50 border border-red-200 rounded-lg p-4 flex items-center gap-3">
            <AlertCircle className="h-5 w-5 text-red-600 flex-shrink-0" />
            <div className="flex-1">
              <p className="text-red-900">Backend Error: {backendError}</p>
            </div>
            <Button
              size="sm"
              variant="outline"
              onClick={() => fetchFresherJobs()}
            >
              Retry
            </Button>
          </div>
        </div>
      )}

      {/* Loading State */}
      {loadingJobs && fresherJobs.length === 0 && (
        <div className="container mx-auto px-4 py-12 text-center">
          <Loader2 className="h-8 w-8 animate-spin mx-auto mb-4 text-blue-600" />
          <p className="text-gray-600">Loading fresher jobs...</p>
        </div>
      )}

      {/* Job Results */}
      <div className="container mx-auto px-4 py-6">
        {currentJobs.length > 0 ? (
          <>
            <div className="grid gap-4 mb-8">
              {currentJobs.map((job) => (
                <Card key={job.id} className="hover:shadow-lg transition-shadow">
                  <CardContent className="pt-6">
                    <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                      {/* Job Info */}
                      <div className="md:col-span-3 space-y-3">
                        <div>
                          <h3 className="text-xl font-bold text-gray-900">{job.title}</h3>
                          <p className="text-blue-600 font-medium">{job.company.name}</p>
                        </div>

                        <div className="flex flex-wrap gap-2">
                          <Badge variant="secondary" className="gap-1">
                            <MapPin className="h-3 w-3" />
                            {job.location}
                          </Badge>
                          <Badge variant="secondary" className="gap-1">
                            <Briefcase className="h-3 w-3" />
                            {job.type}
                          </Badge>
                          {job.isRemote && (
                            <Badge className="bg-green-100 text-green-800">Remote</Badge>
                          )}
                          {job.batch && job.batch.length > 0 && (
                            <Badge className="bg-purple-100 text-purple-800">
                              Batch {job.batch.join(', ')}
                            </Badge>
                          )}
                        </div>

                        {job.skills.length > 0 && (
                          <div>
                            <p className="text-sm text-gray-600 font-medium mb-2">
                              Required Skills:
                            </p>
                            <div className="flex flex-wrap gap-2">
                              {job.skills.slice(0, 5).map((skill, idx) => (
                                <Badge key={idx} variant="outline">
                                  {skill}
                                </Badge>
                              ))}
                              {job.skills.length > 5 && (
                                <Badge variant="outline">+{job.skills.length - 5}</Badge>
                              )}
                            </div>
                          </div>
                        )}

                        {job.description && (
                          <p className="text-sm text-gray-600 line-clamp-2">
                            {job.description.substring(0, 150)}...
                          </p>
                        )}
                      </div>

                      {/* Right Side */}
                      <div className="flex flex-col justify-between">
                        {/* Salary */}
                        {job.salary && (
                          <div className="bg-green-50 rounded-lg p-3 border border-green-200">
                            <p className="text-xs text-green-600 font-medium mb-1">
                              <DollarSign className="h-3 w-3 inline mr-1" />
                              Salary
                            </p>
                            <p className="text-sm font-bold text-green-700">
                              {formatSalary(job)}
                            </p>
                          </div>
                        )}

                        {/* Posted Time */}
                        <div className="text-xs text-gray-500 flex items-center gap-1 mt-2">
                          <Clock className="h-3 w-3" />
                          {new Date(job.postedAt).toLocaleDateString()}
                        </div>

                        {/* Apply Button with Lock */}
                        <JobApplyBlocker jobId={job.id} actionType="apply">
                          <Button
                            onClick={() => handleApplyClick(job)}
                            className="mt-4 w-full bg-blue-600 hover:bg-blue-700 gap-2"
                          >
                            {!isAuthenticated ? (
                              <>
                                <Lock className="h-4 w-4" />
                                Sign In to Apply
                              </>
                            ) : (
                              <>
                                <ExternalLink className="h-4 w-4" />
                                Apply Now
                              </>
                            )}
                          </Button>
                        </JobApplyBlocker>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>

            {/* Pagination */}
            {totalPages > 1 && (
              <div className="flex flex-col items-center gap-6 mt-12">
                <div className="text-sm text-gray-600">
                  Page {currentPage} of {totalPages} • Showing {startIndex + 1}-
                  {Math.min(startIndex + jobsPerPage, filteredJobs.length)} of {filteredJobs.length}{' '}
                  jobs
                </div>

                <div className="flex gap-2">
                  <Button
                    variant="outline"
                    onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                    disabled={currentPage === 1}
                    className="gap-2"
                  >
                    <ChevronLeft className="h-4 w-4" />
                    Previous
                  </Button>

                  {/* Page Numbers */}
                  <div className="flex gap-1">
                    {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
                      const pageNum = currentPage <= 3
                        ? i + 1
                        : currentPage >= totalPages - 2
                        ? totalPages - 4 + i
                        : currentPage - 2 + i;
                      return pageNum > 0 && pageNum <= totalPages ? (
                        <Button
                          key={pageNum}
                          variant={pageNum === currentPage ? 'default' : 'outline'}
                          onClick={() => setCurrentPage(pageNum)}
                          className="w-10"
                        >
                          {pageNum}
                        </Button>
                      ) : null;
                    })}
                  </div>

                  <Button
                    variant="outline"
                    onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                    disabled={currentPage === totalPages}
                    className="gap-2"
                  >
                    Next
                    <ChevronRight className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            )}
          </>
        ) : !loadingJobs && filteredJobs.length === 0 ? (
          <div className="text-center py-12">
            <AlertCircle className="h-12 w-12 mx-auto text-gray-400 mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">No Fresher Jobs Found</h3>
            <p className="text-gray-600 mb-6">
              Try adjusting your filters or check back later for new opportunities.
            </p>
            <Button onClick={clearFilters} variant="outline">
              Clear All Filters
            </Button>
          </div>
        ) : null}
      </div>

      {/* Auth Modal */}
      <AuthRequiredModal
        isOpen={authModalOpen}
        onClose={() => setAuthModalOpen(false)}
        jobTitle={selectedJobForAuth?.title}
        redirectPath={selectedJobForAuth ? `/jobs/${selectedJobForAuth.id}` : '/fresher-jobs'}
      />
    </div>
  );
};

export default FresherJobsPage;
