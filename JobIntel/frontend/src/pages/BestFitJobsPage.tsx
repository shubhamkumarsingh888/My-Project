import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import {
  AlertCircle,
  Briefcase,
  Zap,
  TrendingUp,
  Loader2,
} from 'lucide-react';
import { JobMatchCard } from '@/components/JobMatchCard';
import { MatchBreakdown } from '@/components/MatchBreakdown';
import { useMatchStore } from '@/store/matchStore';
import { useResumeStore } from '@/store/resumeStore';
import { DashboardLayout } from '@/components/layout/DashboardLayout';


interface BestFitJob {
  jobId: string;
  title: string;
  company?: string;
  location?: string;
  workMode?: string;
  matchScore: number;
  skills?: string[];
  description?: string;
}

interface PaginationInfo {
  currentPage: number;
  totalPages: number;
  totalMatches: number;
  matchesPerPage: number;
  minScore: number;
  hasNextPage: boolean;
  hasPrevPage: boolean;
}

export const BestFitJobsPage: React.FC = () => {
  const { resume } = useResumeStore();
  const {
    bestFitJobs,
    currentJobMatch,
    isLoading,
    error,
    getBestFitJobs,
  } = useMatchStore();

  const [selectedJobId, setSelectedJobId] = useState<string | null>(null);
  const [limit, setLimit] = useState(5);

  useEffect(() => {
    if (resume) {
      loadBestFitJobs();
    }
  }, [resume]);

  const loadBestFitJobs = async () => {
    await getBestFitJobs(limit);
  };

  const handleSelectJob = (jobId: string) => {
    setSelectedJobId(jobId);
    // Scroll to match breakdown
    setTimeout(() => {
      document.getElementById('match-breakdown')?.scrollIntoView({ behavior: 'smooth' });
    }, 100);
  };

  if (!resume) {
    return (
      <DashboardLayout>
        <div className="max-w-4xl mx-auto">
          <Card className="border-yellow-200 bg-yellow-50">
            <CardContent className="pt-6">
              <div className="flex gap-4">
                <AlertCircle className="h-6 w-6 text-yellow-600 flex-shrink-0" />
                <div>
                  <h3 className="font-medium text-yellow-900">Resume Required</h3>
                  <p className="text-sm text-yellow-700 mt-1">
                    Please upload your resume first to see your best-fit jobs.
                  </p>
                  <Button className="mt-3 bg-yellow-600 hover:bg-yellow-700">
                    Upload Resume
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout>
      <div className="max-w-6xl mx-auto space-y-6">
        {/* Page Header */}
        <div className="bg-gradient-to-r from-blue-50 to-purple-50 rounded-lg p-8 border border-blue-200">
          <div className="flex items-center gap-3 mb-2">
            <Zap className="h-6 w-6 text-blue-600" />
            <h1 className="text-3xl font-bold">Best Fit Jobs for You</h1>
          </div>
          <p className="text-gray-600">
            Personalized job recommendations based on your resume and experience
          </p>
        </div>

        {/* Error Message */}
        {error && (
          <div className="flex gap-3 p-4 bg-red-50 border border-red-200 rounded-lg">
            <AlertCircle className="h-5 w-5 text-red-600 flex-shrink-0" />
            <div>
              <p className="font-medium text-red-900">Error Loading Jobs</p>
              <p className="text-sm text-red-700">{error}</p>
            </div>
          </div>
        )}

        {/* Recommendation Cards */}
        <div className="grid md:grid-cols-2 gap-4">
          {/* Your Profile Card */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Your Profile</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <div>
                <p className="text-sm text-gray-600">Experience Level</p>
                <p className="font-medium">
                  {resume.experience?.length || 0} year
                  {(resume.experience?.length || 0) !== 1 ? 's' : ''} experience
                </p>
              </div>
              <div>
                <p className="text-sm text-gray-600">Total Skills</p>
                <p className="font-medium">{resume.skills?.length || 0} skills</p>
              </div>
              <div>
                <p className="text-sm text-gray-600">Top Skills</p>
                <div className="flex flex-wrap gap-1 mt-1">
                  {resume.skills?.slice(0, 3).map((skill) => (
                    <Badge key={skill} className="bg-blue-100 text-blue-800">
                      {skill}
                    </Badge>
                  ))}
                  {(resume.skills?.length || 0) > 3 && (
                    <Badge variant="outline">+{(resume.skills?.length || 0) - 3}</Badge>
                  )}
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Matching Algorithm Info */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">How We Match</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3 text-sm">
              <div className="flex gap-2">
                <div className="flex-shrink-0 w-6 h-6 rounded-full bg-green-100 text-green-700 flex items-center justify-center font-bold text-xs">
                  ✓
                </div>
                <span>Skills match with 70%+ accuracy</span>
              </div>
              <div className="flex gap-2">
                <div className="flex-shrink-0 w-6 h-6 rounded-full bg-green-100 text-green-700 flex items-center justify-center font-bold text-xs">
                  ✓
                </div>
                <span>Experience level compatibility</span>
              </div>
              <div className="flex gap-2">
                <div className="flex-shrink-0 w-6 h-6 rounded-full bg-green-100 text-green-700 flex items-center justify-center font-bold text-xs">
                  ✓
                </div>
                <span>Salary expectations alignment</span>
              </div>
              <div className="flex gap-2">
                <div className="flex-shrink-0 w-6 h-6 rounded-full bg-green-100 text-green-700 flex items-center justify-center font-bold text-xs">
                  ✓
                </div>
                <span>Location and remote preferences</span>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Best Fit Jobs List */}
        <div className="space-y-4">
          <div className="flex justify-between items-center">
            <h2 className="text-2xl font-bold">Top {bestFitJobs.length} Matches</h2>
            {isLoading && (
              <div className="flex items-center gap-2 text-blue-600">
                <Loader2 className="h-4 w-4 animate-spin" />
                <span className="text-sm">Loading recommendations...</span>
              </div>
            )}
          </div>

          {isLoading && bestFitJobs.length === 0 ? (
            <div className="flex justify-center items-center py-12">
              <Loader2 className="h-8 w-8 animate-spin text-blue-600" />
            </div>
          ) : bestFitJobs.length === 0 ? (
            <Card>
              <CardContent className="py-12 text-center">
                <Briefcase className="h-12 w-12 mx-auto text-gray-400 mb-4" />
                <h3 className="font-medium text-gray-900 mb-2">No Jobs Found</h3>
                <p className="text-gray-600 mb-4">
                  We couldn't find any best-fit jobs. Try uploading a more detailed resume or check back later.
                </p>
                <Button variant="outline">View All Matched Jobs</Button>
              </CardContent>
            </Card>
          ) : (
            <div className="space-y-4">
              {bestFitJobs.map((job, index) => (
                <div
                  key={job.id}
                  onClick={() => handleSelectJob(job.id)}
                  className={`cursor-pointer transition-all ${
                    selectedJobId === job.id ? 'ring-2 ring-blue-500 rounded-lg' : ''
                  }`}
                >
                  <JobMatchCard
                    job={job}
                    matchScore={job.matchScore}
                    matchedSkills={job.matchedSkills || []}
                    missingSkills={job.missingSkills || []}
                    onApply={() => {
                      alert('Apply clicked');
                    }}
                    onSave={() => {
                      alert('Save clicked');
                    }}
                  />
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Load More Button */}
        {bestFitJobs.length > 0 && bestFitJobs.length < 20 && (
          <div className="flex justify-center">
            <Button
              variant="outline"
              onClick={() => {
                setLimit(limit + 5);
                loadBestFitJobs();
              }}
              disabled={isLoading}
              className="flex items-center gap-2"
            >
              {isLoading ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Loading more...
                </>
              ) : (
                <>
                  <TrendingUp className="h-4 w-4" />
                  Load More Recommendations
                </>
              )}
            </Button>
          </div>
        )}

        {/* Match Breakdown for Selected Job */}
        {selectedJobId && currentJobMatch && (
          <Card id="match-breakdown" className="ring-2 ring-blue-500">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Briefcase className="h-5 w-5" />
                Why We Recommend: {currentJobMatch.title}
              </CardTitle>
              <CardDescription>
                This job is an excellent match for your background
              </CardDescription>
            </CardHeader>
            <CardContent>
              <MatchBreakdown
                matchScore={currentJobMatch.matchScore}
                breakdown={currentJobMatch.breakdown}
                matchedSkills={currentJobMatch.matchedSkills || []}
                missingSkills={currentJobMatch.missingSkills || []}
                userSkillLevel={resume?.experience?.length || 0}
                jobExperienceLevel={currentJobMatch.level || 'mid'}
                userSalaryExpectation={100000}
                jobSalaryMin={currentJobMatch.salaryMin || 0}
                jobSalaryMax={currentJobMatch.salaryMax || 100000}
                userLocation={resume?.location || 'Any'}
                jobLocation={currentJobMatch.location || 'Not specified'}
                jobRemote={currentJobMatch.remote || false}
                recommendations={currentJobMatch.recommendations || []}
              />

              <div className="mt-6 flex gap-2">
                <Button className="flex-1 bg-blue-600 hover:bg-blue-700">
                  Apply Now
                </Button>
                <Button variant="outline" className="flex-1">
                  Save for Later
                </Button>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Tips Section */}
        <Card className="bg-gradient-to-r from-blue-50 to-purple-50">
          <CardHeader>
            <CardTitle className="text-lg">Tips for Better Matches</CardTitle>
          </CardHeader>
          <CardContent>
            <ul className="space-y-3 text-sm">
              <li className="flex items-start gap-3">
                <span className="inline-flex items-center justify-center w-6 h-6 rounded-full bg-blue-200 text-blue-700 font-bold text-xs flex-shrink-0">
                  1
                </span>
                <span>Keep your resume updated with recent projects and achievements</span>
              </li>
              <li className="flex items-start gap-3">
                <span className="inline-flex items-center justify-center w-6 h-6 rounded-full bg-blue-200 text-blue-700 font-bold text-xs flex-shrink-0">
                  2
                </span>
                <span>Add specific metrics and percentages to highlight your impact</span>
              </li>
              <li className="flex items-start gap-3">
                <span className="inline-flex items-center justify-center w-6 h-6 rounded-full bg-blue-200 text-blue-700 font-bold text-xs flex-shrink-0">
                  3
                </span>
                <span>Include certifications and licenses to strengthen your profile</span>
              </li>
              <li className="flex items-start gap-3">
                <span className="inline-flex items-center justify-center w-6 h-6 rounded-full bg-blue-200 text-blue-700 font-bold text-xs flex-shrink-0">
                  4
                </span>
                <span>Be specific with skill names used in the industry</span>
              </li>
            </ul>
          </CardContent>
        </Card>
      </div>
    </DashboardLayout>
  );
};

export default BestFitJobsPage;
