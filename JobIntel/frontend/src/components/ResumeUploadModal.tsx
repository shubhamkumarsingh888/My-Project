import React, { useCallback, useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent } from '@/components/ui/card';
import { Upload, X, CheckCircle2, AlertCircle, Loader2 } from 'lucide-react';
import { useResumeStore } from '@/store/resumeStore';

interface ResumeUploadModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess?: (resumeData: any) => void;
}

export const ResumeUploadModal: React.FC<ResumeUploadModalProps> = ({
  isOpen,
  onClose,
  onSuccess,
}) => {
  const [dragActive, setDragActive] = useState(false);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const { uploadResume, isLoading, error, successMessage } = useResumeStore();

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === 'dragenter' || e.type === 'dragover') {
      setDragActive(true);
    } else if (e.type === 'dragleave') {
      setDragActive(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);

    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      const file = e.dataTransfer.files[0];
      if (isValidFile(file)) {
        setSelectedFile(file);
      }
    }
  };

  const handleFileInput = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      if (isValidFile(file)) {
        setSelectedFile(file);
      }
    }
  };

  const isValidFile = (file: File) => {
    const validTypes = ['application/pdf', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'];
    const validExtensions = ['pdf', 'docx'];
    const extension = file.name.split('.').pop()?.toLowerCase();

    if (!validTypes.includes(file.type) && !validExtensions.includes(extension || '')) {
      alert('Please upload a PDF or DOCX file');
      return false;
    }

    if (file.size > 5 * 1024 * 1024) {
      alert('File size must be less than 5MB');
      return false;
    }

    return true;
  };

  const handleUpload = async () => {
    if (!selectedFile) return;

    try {
      const resumeData = await uploadResume(selectedFile);
      if (onSuccess) {
        onSuccess(resumeData);
      }
      setTimeout(() => {
        onClose();
        setSelectedFile(null);
      }, 1500);
    } catch (err) {
      console.error('Upload failed:', err);
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-[600px]">
        <DialogHeader>
          <DialogTitle>Upload Your Resume</DialogTitle>
          <DialogDescription>
            Upload your resume (PDF or DOCX) to extract skills and get job recommendations
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          {/* Upload Area */}
          <div
            className={`border-2 border-dashed rounded-lg p-8 text-center cursor-pointer transition-colors ${
              dragActive
                ? 'border-blue-500 bg-blue-50'
                : selectedFile
                ? 'border-green-500 bg-green-50'
                : 'border-gray-300 bg-gray-50 hover:border-gray-400'
            }`}
            onDragEnter={handleDrag}
            onDragLeave={handleDrag}
            onDragOver={handleDrag}
            onDrop={handleDrop}
          >
            {selectedFile ? (
              <div className="space-y-2">
                <CheckCircle2 className="h-8 w-8 text-green-600 mx-auto" />
                <p className="font-medium text-green-900">File Selected</p>
                <p className="text-sm text-green-700">{selectedFile.name}</p>
                <p className="text-xs text-green-600">{(selectedFile.size / 1024 / 1024).toFixed(2)} MB</p>
              </div>
            ) : (
              <div className="space-y-2">
                <Upload className="h-8 w-8 text-gray-400 mx-auto" />
                <p className="font-medium text-gray-900">Drag and drop your resume</p>
                <p className="text-sm text-gray-600">or click to browse</p>
                <p className="text-xs text-gray-500">PDF or DOCX, up to 5MB</p>
                <input
                  type="file"
                  onChange={handleFileInput}
                  className="hidden"
                  id="resume-input"
                  accept=".pdf,.docx"
                />
                <label htmlFor="resume-input" className="cursor-pointer">
                  <Button variant="outline" size="sm" onClick={(e) => e.preventDefault()}>
                    Browse Files
                  </Button>
                </label>
              </div>
            )}
          </div>

          {/* File Input Hidden */}
          <input
            type="file"
            onChange={handleFileInput}
            className="hidden"
            id="resume-input"
            accept=".pdf,.docx"
          />

          {/* Error Message */}
          {error && (
            <div className="flex gap-3 p-3 bg-red-50 border border-red-200 rounded-lg">
              <AlertCircle className="h-5 w-5 text-red-600 flex-shrink-0" />
              <p className="text-sm text-red-700">{error}</p>
            </div>
          )}

          {/* Success Message */}
          {successMessage && (
            <div className="flex gap-3 p-3 bg-green-50 border border-green-200 rounded-lg">
              <CheckCircle2 className="h-5 w-5 text-green-600 flex-shrink-0" />
              <p className="text-sm text-green-700">{successMessage}</p>
            </div>
          )}

          {/* File Info */}
          {selectedFile && (
            <Card>
              <CardContent className="pt-6">
                <div className="space-y-2 text-sm">
                  <p className="text-gray-600">We will extract:</p>
                  <ul className="list-disc list-inside space-y-1 text-gray-700">
                    <li>Professional skills and expertise</li>
                    <li>Work experience and tenure</li>
                    <li>Education and certifications</li>
                    <li>Career progression patterns</li>
                  </ul>
                </div>
              </CardContent>
            </Card>
          )}

          {/* Action Buttons */}
          <div className="flex gap-2 justify-end pt-4">
            <Button
              variant="outline"
              onClick={() => {
                onClose();
                setSelectedFile(null);
              }}
              disabled={isLoading}
            >
              Cancel
            </Button>
            <Button
              onClick={handleUpload}
              disabled={!selectedFile || isLoading}
              className="bg-blue-600 hover:bg-blue-700"
            >
              {isLoading ? (
                <>
                  <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                  Uploading...
                </>
              ) : (
                'Upload Resume'
              )}
            </Button>
          </div>

          {/* Tips */}
          <div className="p-3 bg-blue-50 border border-blue-200 rounded-lg">
            <p className="text-xs text-blue-700">
              💡 <strong>Tip:</strong> For best results, use a well-formatted resume with clear sections for skills, experience, and education.
            </p>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};
