import React from 'react';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { CheckCircle2, Circle, AlertCircle } from 'lucide-react';

interface JobMatchCardProps {
  job: any;
  matchScore: number;
  matchedSkills: string[];
  missingSkills: string[];
  onApply: () => void;
  onSave?: () => void;
}

export const JobMatchCard: React.FC<JobMatchCardProps> = ({
  job,
  matchScore,
  matchedSkills,
  missingSkills,
  onApply,
  onSave,
}) => {
  const getMatchColor = (score: number) => {
    if (score >= 80) return 'bg-green-500';
    if (score >= 60) return 'bg-blue-500';
    if (score >= 40) return 'bg-yellow-500';
    return 'bg-red-500';
  };

  const getMatchLabel = (score: number) => {
    if (score >= 80) return 'Great Match';
    if (score >= 60) return 'Good Match';
    if (score >= 40) return 'Moderate Match';
    return 'Low Match';
  };

  return (
    <Card className="hover:shadow-lg transition-shadow">
      <CardContent className="pt-6">
        {/* Match Score Header */}
        <div className="flex items-start justify-between mb-4">
          <div>
            <h3 className="font-semibold text-lg text-gray-900">{job.title}</h3>
            <p className="text-sm text-gray-600">{job.company}</p>
          </div>
          <div className="text-right">
            <div className={`text-2xl font-bold text-white rounded-lg px-3 py-2 ${getMatchColor(matchScore)}`}>
              {matchScore}%
            </div>
            <p className="text-xs text-gray-600 mt-1">{getMatchLabel(matchScore)}</p>
          </div>
        </div>

        {/* Job Details */}
        <div className="grid grid-cols-2 gap-2 mb-4 text-sm">
          {job.experience_level && (
            <div>
              <span className="text-gray-600">Level:</span>
              <span className="ml-1 font-medium">{job.experience_level}</span>
            </div>
          )}
          {job.salary && (
            <div>
              <span className="text-gray-600">Salary:</span>
              <span className="ml-1 font-medium">
                ₹{job.salary.min / 100000}L - ₹{job.salary.max / 100000}L
              </span>
            </div>
          )}
          {job.remote !== undefined && (
            <div>
              <span className="text-gray-600">Work:</span>
              <span className="ml-1 font-medium">
                {typeof job.remote === 'boolean'
                  ? job.remote ? 'Remote' : 'Onsite'
                  : job.remote}
              </span>
            </div>
          )}
          {job.location && (
            <div>
              <span className="text-gray-600">Location:</span>
              <span className="ml-1 font-medium">{job.location}</span>
            </div>
          )}
        </div>

        {/* Skills Match */}
        <div className="mb-4">
          <div className="flex items-center mb-2">
            <CheckCircle2 className="h-4 w-4 text-green-500 mr-1" />
            <span className="text-sm font-medium text-gray-700">Matched Skills ({matchedSkills.length})</span>
          </div>
          <div className="flex flex-wrap gap-1 mb-3">
            {matchedSkills.slice(0, 5).map((skill) => (
              <Badge key={skill} variant="default" className="bg-green-100 text-green-800">
                {skill}
              </Badge>
            ))}
            {matchedSkills.length > 5 && (
              <Badge variant="outline">+{matchedSkills.length - 5}</Badge>
            )}
          </div>

          {missingSkills.length > 0 && (
            <>
              <div className="flex items-center mb-2">
                <AlertCircle className="h-4 w-4 text-orange-500 mr-1" />
                <span className="text-sm font-medium text-gray-700">Missing Skills ({missingSkills.length})</span>
              </div>
              <div className="flex flex-wrap gap-1">
                {missingSkills.slice(0, 5).map((skill) => (
                  <Badge key={skill} variant="outline" className="text-orange-700 border-orange-200">
                    {skill}
                  </Badge>
                ))}
                {missingSkills.length > 5 && (
                  <Badge variant="outline">+{missingSkills.length - 5}</Badge>
                )}
              </div>
            </>
          )}
        </div>

        {/* Description Preview */}
        {job.description && (
          <p className="text-sm text-gray-600 mb-4 line-clamp-2">
            {job.description}
          </p>
        )}

        {/* Action Buttons */}
        <div className="flex gap-2">
          <Button
            onClick={onApply}
            className="flex-1 bg-blue-600 hover:bg-blue-700"
          >
            Apply Now
          </Button>
          {onSave && (
            <Button
              onClick={onSave}
              variant="outline"
            >
              Save
            </Button>
          )}
        </div>
      </CardContent>
    </Card>
  );
};
