import { create } from 'zustand';
import { apiClient } from '@/services/axiosConfig';

// Types
export interface Resume {
  id: string;
  userId: string;
  fileName: string;
  fileUrl: string;
  uploadedAt: Date;
  extractedSkills: string[];
  workExperience: WorkExp[];
  education: Education[];
  certifications: Certification[];
  rawText: string;
}

export interface WorkExp {
  title: string;
  company: string;
  startDate: Date;
  endDate?: Date;
  isCurrent: boolean;
  description: string;
}

export interface Education {
  degree: string;
  institution: string;
  field: string;
  graduationDate: Date;
}

export interface Certification {
  name: string;
  issuer: string;
  issueDate: Date;
  credentialUrl?: string;
}

// Store State
interface ResumeStoreState {
  resume: Resume | null;
  extractedSkills: string[];
  isLoading: boolean;
  error: string | null;
  successMessage: string | null;
  
  // Actions
  uploadResume: (file: File) => Promise<void>;
  updateSkills: (skills: string[]) => Promise<void>;
  deleteResume: () => Promise<void>;
  getResumeData: () => Promise<void>;
  clearMessages: () => void;
  resetResume: () => void;
}

// Create Store
export const useResumeStore = create<ResumeStoreState>((set, get) => {
  return {
    resume: null,
    extractedSkills: [],
    isLoading: false,
    error: null,
    successMessage: null,

    // Upload resume
    uploadResume: async (file: File) => {
      set({ isLoading: true, error: null, successMessage: null });
      
      try {
        const formData = new FormData();
        formData.append('file', file);

        const response = await apiClient.post(
          `/api/resume/upload`,
          formData
        );

        const resumeData = response.data.data;
        set({
          resume: resumeData,
          extractedSkills: resumeData.extractedSkills || [],
          successMessage: 'Resume uploaded successfully!',
          isLoading: false,
        });

        return resumeData;
      } catch (error: any) {
        const errorMsg = error.response?.data?.message || 'Failed to upload resume';
        set({
          error: errorMsg,
          isLoading: false,
        });
        throw error;
      }
    },

    // Update extracted skills
    updateSkills: async (skills: string[]) => {
      set({ isLoading: true, error: null });
      
      try {
        const response = await apiClient.post(
          `/api/resume/${get().resume?.id}/skills`,
          { skills },
        );

        set({
          extractedSkills: skills,
          successMessage: 'Skills updated successfully!',
          isLoading: false,
        });

        return response.data;
      } catch (error: any) {
        const errorMsg = error.response?.data?.message || 'Failed to update skills';
        set({
          error: errorMsg,
          isLoading: false,
        });
        throw error;
      }
    },

    // Delete resume
    deleteResume: async () => {
      set({ isLoading: true, error: null });
      
      try {
        const resumeId = get().resume?.id;
        if (!resumeId) {
          throw new Error('No resume to delete');
        }

        await apiClient.delete(
          `/api/resume/${resumeId}`
        );

        set({
          resume: null,
          extractedSkills: [],
          successMessage: 'Resume deleted successfully!',
          isLoading: false,
        });
      } catch (error: any) {
        const errorMsg = error.response?.data?.message || 'Failed to delete resume';
        set({
          error: errorMsg,
          isLoading: false,
        });
        throw error;
      }
    },

    // Get resume data
    getResumeData: async () => {
      set({ isLoading: true, error: null });
      
      try {
        const response = await apiClient.get(
          `/api/resume/user`
        );

        const resumeData = response.data.data;
        set({
          resume: resumeData,
          extractedSkills: resumeData?.extractedSkills || [],
          isLoading: false,
        });

        return resumeData;
      } catch (error: any) {
        // Resume not found is not an error, just empty state
        if (error.response?.status === 404) {
          set({
            resume: null,
            extractedSkills: [],
            isLoading: false,
          });
          return null;
        }

        const errorMsg = error.response?.data?.message || 'Failed to fetch resume';
        set({
          error: errorMsg,
          isLoading: false,
        });
        throw error;
      }
    },

    // Clear messages
    clearMessages: () => {
      set({
        error: null,
        successMessage: null,
      });
    },

    // Reset store
    resetResume: () => {
      set({
        resume: null,
        extractedSkills: [],
        isLoading: false,
        error: null,
        successMessage: null,
      });
    },
  };
});
