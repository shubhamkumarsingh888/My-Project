import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { AlertCircle, CheckCircle2, Trash2, Download, AlertTriangle } from 'lucide-react';
import { ResumeUploadModal } from '@/components/ResumeUploadModal';
import { useResumeStore } from '@/store/resumeStore';
import { DashboardLayout } from '@/components/layout/DashboardLayout';

export const ResumeUploadPage: React.FC = () => {
  const {
    resume,
    extractedSkills,
    isLoading,
    error,
    successMessage,
    deleteResume,
    clearMessages,
  } = useResumeStore();

  const [uploadModalOpen, setUploadModalOpen] = useState(false);

  const handleDeleteResume = async () => {
    if (confirm('Are you sure you want to delete your resume? This cannot be undone.')) {
      try {
        await deleteResume();
      } catch (err) {
        console.error('Failed to delete resume:', err);
      }
    }
  };

  const handleUploadSuccess = () => {
    setUploadModalOpen(false);
  };

  // Calculate skill gaps - compare extracted skills with job market demands
  const commonSkills = ['JavaScript', 'React', 'TypeScript', 'Python', 'AWS', 'Docker', 'SQL', 'Git'];
  const missingSkills = commonSkills.filter(
    (skill) => !extractedSkills.some((s) => s.toLowerCase().includes(skill.toLowerCase()))
  );

  const experienceLevel = resume?.experience?.length || 0;
  const getLevelLabel = () => {
    if (experienceLevel === 0) return 'Fresher';
    if (experienceLevel === 1) return 'Junior Developer';
    if (experienceLevel <= 3) return 'Mid-level Developer';
    if (experienceLevel <= 5) return 'Senior Developer';
    return 'Principal/Lead';
  };

  return (
    <DashboardLayout>
      <div className="max-w-4xl mx-auto space-y-6">
        {/* Page Header */}
        <div>
          <h1 className="text-3xl font-bold">Resume Management</h1>
          <p className="text-gray-600 mt-2">
            Upload and manage your resume. We'll extract your skills and match you with relevant jobs.
          </p>
        </div>

        {/* Messages */}
        {error && (
          <div className="flex gap-3 p-4 bg-red-50 border border-red-200 rounded-lg">
            <AlertCircle className="h-5 w-5 text-red-600 flex-shrink-0" />
            <div className="flex-1">
              <p className="font-medium text-red-900">Error</p>
              <p className="text-sm text-red-700">{error}</p>
            </div>
            <button onClick={clearMessages} className="text-red-600 hover:text-red-800">
              ✕
            </button>
          </div>
        )}

        {successMessage && (
          <div className="flex gap-3 p-4 bg-green-50 border border-green-200 rounded-lg">
            <CheckCircle2 className="h-5 w-5 text-green-600 flex-shrink-0" />
            <div className="flex-1">
              <p className="font-medium text-green-900">Success</p>
              <p className="text-sm text-green-700">{successMessage}</p>
            </div>
            <button onClick={clearMessages} className="text-green-600 hover:text-green-800">
              ✕
            </button>
          </div>
        )}

        {/* Current Resume Card */}
        {resume ? (
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <CheckCircle2 className="h-5 w-5 text-green-600" />
                Your Resume
              </CardTitle>
              <CardDescription>Uploaded on {new Date(resume.uploadedAt).toLocaleDateString()}</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="border rounded-lg p-4 bg-gray-50">
                <h3 className="font-medium mb-2">{resume.fileName}</h3>
                <p className="text-sm text-gray-600 mb-4">
                  {resume.fileSize} • {new Date(resume.uploadedAt).toLocaleString()}
                </p>
                <div className="flex gap-2">
                  <Button variant="outline" size="sm">
                    <Download className="h-4 w-4 mr-2" />
                    Download
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setUploadModalOpen(true)}
                  >
                    Replace
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={handleDeleteResume}
                    disabled={isLoading}
                    className="text-red-600 hover:text-red-700"
                  >
                    <Trash2 className="h-4 w-4 mr-2" />
                    Delete
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        ) : (
          <Card className="border-dashed border-2 border-gray-300">
            <CardHeader>
              <CardTitle>No Resume Uploaded</CardTitle>
              <CardDescription>
                Upload your resume to get started with AI-powered job matching
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Button
                onClick={() => setUploadModalOpen(true)}
                size="lg"
                className="bg-blue-600 hover:bg-blue-700 w-full"
              >
                Upload Resume
              </Button>
            </CardContent>
          </Card>
        )}

        {/* Extracted Skills */}
        {extractedSkills.length > 0 && (
          <Card>
            <CardHeader>
              <CardTitle>Extracted Skills</CardTitle>
              <CardDescription>
                {extractedSkills.length} skills found in your resume
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="flex flex-wrap gap-2">
                {extractedSkills.map((skill, idx) => (
                  <Badge
                    key={idx}
                    className="bg-green-100 text-green-800 hover:bg-green-200"
                  >
                    {skill}
                  </Badge>
                ))}
              </div>
              <Button
                variant="outline"
                size="sm"
                className="mt-4"
              >
                Edit Skills
              </Button>
            </CardContent>
          </Card>
        )}

        {/* Skill Gaps */}
        {missingSkills.length > 0 && (
          <Card className="border-yellow-200 bg-yellow-50">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <AlertTriangle className="h-5 w-5 text-yellow-600" />
                Skills to Develop
              </CardTitle>
              <CardDescription>
                Popular skills in job market that are missing from your resume
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex flex-wrap gap-2">
                {missingSkills.map((skill) => (
                  <Badge
                    key={skill}
                    variant="outline"
                    className="border-yellow-300 text-yellow-700"
                  >
                    {skill}
                  </Badge>
                ))}
              </div>
              <div className="bg-white rounded-lg p-4 border border-yellow-200">
                <h4 className="font-medium text-sm mb-2">Learning Path</h4>
                <p className="text-sm text-gray-600 mb-3">
                  Adding these skills to your resume could increase your matching score by up to 35%.
                </p>
                <Button variant="outline" size="sm">
                  View Learning Resources
                </Button>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Experience Summary */}
        {resume && (
          <Card>
            <CardHeader>
              <CardTitle>Career Summary</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="p-4 bg-blue-50 rounded-lg border border-blue-200">
                  <p className="text-sm text-blue-600 font-medium">Current Level</p>
                  <p className="text-2xl font-bold text-blue-700 mt-1">{getLevelLabel()}</p>
                </div>
                <div className="p-4 bg-purple-50 rounded-lg border border-purple-200">
                  <p className="text-sm text-purple-600 font-medium">Years of Experience</p>
                  <p className="text-2xl font-bold text-purple-700 mt-1">
                    {experienceLevel} {experienceLevel === 1 ? 'year' : 'years'}
                  </p>
                </div>
                <div className="p-4 bg-green-50 rounded-lg border border-green-200">
                  <p className="text-sm text-green-600 font-medium">Skills Count</p>
                  <p className="text-2xl font-bold text-green-700 mt-1">{extractedSkills.length}</p>
                </div>
              </div>

              {resume.experience && resume.experience.length > 0 && (
                <div className="mt-4">
                  <h4 className="font-medium mb-3">Work Experience</h4>
                  <div className="space-y-3">
                    {resume.experience.map((exp, idx) => (
                      <div key={idx} className="border-l-4 border-blue-500 pl-4">
                        <p className="font-medium">{exp.title}</p>
                        <p className="text-sm text-gray-600">{exp.company}</p>
                        <p className="text-xs text-gray-500">
                          {exp.startDate} - {exp.endDate || 'Present'}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        )}

        {/* Tips Card */}
        <Card className="bg-gradient-to-r from-blue-50 to-purple-50">
          <CardHeader>
            <CardTitle className="text-lg">Tips for Better Matching</CardTitle>
          </CardHeader>
          <CardContent>
            <ul className="space-y-2 text-sm">
              <li className="flex items-start gap-3">
                <span className="text-blue-600 font-bold flex-shrink-0">1.</span>
                <span>Use clear, specific skill names in your resume</span>
              </li>
              <li className="flex items-start gap-3">
                <span className="text-blue-600 font-bold flex-shrink-0">2.</span>
                <span>Include both technical and soft skills</span>
              </li>
              <li className="flex items-start gap-3">
                <span className="text-blue-600 font-bold flex-shrink-0">3.</span>
                <span>Keep your resume updated with recent experiences</span>
              </li>
              <li className="flex items-start gap-3">
                <span className="text-blue-600 font-bold flex-shrink-0">4.</span>
                <span>Add metrics and achievements to strengthen your profile</span>
              </li>
            </ul>
          </CardContent>
        </Card>
      </div>

      {/* Upload Modal */}
      <ResumeUploadModal
        isOpen={uploadModalOpen}
        onClose={() => setUploadModalOpen(false)}
        onSuccess={handleUploadSuccess}
      />
    </DashboardLayout>
  );
};
