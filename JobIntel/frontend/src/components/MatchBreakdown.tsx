import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { Badge } from '@/components/ui/badge';
import { CheckCircle2, AlertCircle, TrendingUp } from 'lucide-react';

interface MatchBreakdownProps {
  matchScore: number;
  breakdown: {
    skills: number;
    salary: number;
    experience: number;
    location: number;
  };
  matchedSkills: string[];
  missingSkills: string[];
  salaryMatch: boolean;
  experienceMatch: number;
  locationMatch: boolean;
  salary?: {
    min: number;
    max: number;
    currency: string;
  };
  userSalaryRange?: {
    min: number;
    max: number;
  };
  jobExperienceLevel?: string;
  userExperience?: number;
  remote?: boolean | string;
  location?: string;
}

export const MatchBreakdown: React.FC<MatchBreakdownProps> = ({
  matchScore,
  breakdown,
  matchedSkills,
  missingSkills,
  salaryMatch,
  experienceMatch,
  locationMatch,
  salary,
  userSalaryRange,
  jobExperienceLevel,
  userExperience,
  remote,
  location,
}) => {
  const getScoreColor = (score: number) => {
    if (score >= 80) return 'text-green-600';
    if (score >= 60) return 'text-blue-600';
    if (score >= 40) return 'text-yellow-600';
    return 'text-red-600';
  };

  const getProgressColor = (score: number) => {
    if (score >= 80) return 'bg-green-500';
    if (score >= 60) return 'bg-blue-500';
    if (score >= 40) return 'bg-yellow-500';
    return 'bg-red-500';
  };

  return (
    <div className="space-y-4">
      {/* Overall Match Score */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Your Match Score</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex items-center justify-between mb-4">
            <div>
              <div className={`text-4xl font-bold ${getScoreColor(matchScore)}`}>
                {matchScore}%
              </div>
              <p className="text-sm text-gray-600 mt-1">
                {matchScore >= 80
                  ? '🎯 Great Match - High potential fit'
                  : matchScore >= 60
                  ? '✅ Good Match - Suitable for you'
                  : matchScore >= 40
                  ? '⚠️ Moderate Match - Could be learning opportunity'
                  : '❌ Low Match - May need additional skills'}
              </p>
            </div>
          </div>
          <Progress value={matchScore} className="h-3" />
        </CardContent>
      </Card>

      {/* Breakdown by Category */}
      <div className="grid grid-cols-2 gap-4">
        {/* Skills Match */}
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between mb-2">
              <h4 className="font-semibold text-sm">Skills Match</h4>
              <span className={`text-lg font-bold ${getScoreColor(breakdown.skills)}`}>
                {breakdown.skills}%
              </span>
            </div>
            <Progress value={breakdown.skills} className="h-2 mb-3" />
            <p className="text-xs text-gray-600">
              {matchedSkills.length} matched, {missingSkills.length} missing
            </p>
          </CardContent>
        </Card>

        {/* Salary Match */}
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between mb-2">
              <h4 className="font-semibold text-sm">Salary Match</h4>
              <span className={`text-lg font-bold ${getScoreColor(breakdown.salary)}`}>
                {breakdown.salary}%
              </span>
            </div>
            <Progress value={breakdown.salary} className="h-2 mb-3" />
            <p className="text-xs text-gray-600">
              {salaryMatch ? '✓ Within your range' : '⚠️ Outside your range'}
            </p>
          </CardContent>
        </Card>

        {/* Experience Match */}
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between mb-2">
              <h4 className="font-semibold text-sm">Experience</h4>
              <span className={`text-lg font-bold ${getScoreColor(experienceMatch)}`}>
                {experienceMatch}%
              </span>
            </div>
            <Progress value={experienceMatch} className="h-2 mb-3" />
            <p className="text-xs text-gray-600">
              {jobExperienceLevel && (
                <>
                  Job: {jobExperienceLevel}
                  {userExperience && ` | You: ${userExperience}yrs`}
                </>
              )}
            </p>
          </CardContent>
        </Card>

        {/* Location Match */}
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between mb-2">
              <h4 className="font-semibold text-sm">Location</h4>
              <span className={`text-lg font-bold ${getScoreColor(breakdown.location)}`}>
                {breakdown.location}%
              </span>
            </div>
            <Progress value={breakdown.location} className="h-2 mb-3" />
            <p className="text-xs text-gray-600">
              {typeof remote === 'string' ? remote : remote ? 'Remote' : 'Onsite'}
              {location && ` | ${location}`}
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Detailed Skills Analysis */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Skills Analysis</CardTitle>
        </CardHeader>
        <CardContent>
          {matchedSkills.length > 0 && (
            <div className="mb-4">
              <div className="flex items-center mb-2">
                <CheckCircle2 className="h-4 w-4 text-green-500 mr-2" />
                <h4 className="font-medium text-sm">Matched Skills ({matchedSkills.length})</h4>
              </div>
              <div className="flex flex-wrap gap-2 ml-6">
                {matchedSkills.map((skill) => (
                  <Badge key={skill} className="bg-green-100 text-green-800">
                    {skill}
                  </Badge>
                ))}
              </div>
            </div>
          )}

          {missingSkills.length > 0 && (
            <div>
              <div className="flex items-center mb-2">
                <AlertCircle className="h-4 w-4 text-orange-500 mr-2" />
                <h4 className="font-medium text-sm">Missing Skills ({missingSkills.length})</h4>
              </div>
              <div className="flex flex-wrap gap-2 ml-6">
                {missingSkills.map((skill) => (
                  <Badge key={skill} variant="outline" className="text-orange-700 border-orange-200">
                    {skill}
                  </Badge>
                ))}
              </div>
              <p className="text-xs text-gray-600 mt-2 ml-6">
                💡 Tip: Consider learning these skills to increase your match score
              </p>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Salary Details */}
      {salary && (
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Salary Information</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              <div className="flex justify-between">
                <span className="text-sm text-gray-600">Job Offering:</span>
                <span className="font-medium">
                  ₹{salary.min / 100000}L - ₹{salary.max / 100000}L {salary.currency}
                </span>
              </div>
              {userSalaryRange && (
                <div className="flex justify-between">
                  <span className="text-sm text-gray-600">Your Expectation:</span>
                  <span className="font-medium">
                    ₹{userSalaryRange.min / 100000}L - ₹{userSalaryRange.max / 100000}L
                  </span>
                </div>
              )}
              <div className="pt-2 border-t">
                <div className="flex items-center">
                  {salaryMatch ? (
                    <>
                      <CheckCircle2 className="h-4 w-4 text-green-500 mr-2" />
                      <span className="text-sm text-green-700">Salary matches your expectations</span>
                    </>
                  ) : (
                    <>
                      <AlertCircle className="h-4 w-4 text-orange-500 mr-2" />
                      <span className="text-sm text-orange-700">Salary is outside your range</span>
                    </>
                  )}
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Recommendation */}
      <Card className="border-blue-200 bg-blue-50">
        <CardContent className="pt-6">
          <div className="flex gap-3">
            <TrendingUp className="h-5 w-5 text-blue-600 flex-shrink-0 mt-0.5" />
            <div>
              <h4 className="font-semibold text-sm text-blue-900 mb-1">Recommendation</h4>
              <p className="text-sm text-blue-800">
                {matchScore >= 80
                  ? '🎯 This is an excellent match! You meet most requirements and should apply immediately.'
                  : matchScore >= 60
                  ? '✅ You have a good match with this position. Your skills align well with the requirements.'
                  : matchScore >= 40
                  ? '📚 This could be a good learning opportunity. You have some matching skills and could develop others.'
                  : '💪 This role would be a stretch. Consider building the missing skills first or applying for roles with lower requirements.'}
              </p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};
