import { create } from 'zustand';
import { apiClient } from '@/services/axiosConfig';

// Types
export interface JobMatch {
  jobId: string;
  matchScore: number; // 0-100
  matchedSkills: string[];
  missingSkills: string[];
  salaryMatch: boolean;
  experienceMatch: number; // 0-100
  locationMatch: boolean;
  breakdown: {
    skills: number;
    salary: number;
    experience: number;
    location: number;
  };
  job?: {
    id: string;
    title: string;
    company: string;
    description: string;
    salary?: {
      min: number;
      max: number;
      currency: string;
    };
    experience_level?: string;
    remote?: boolean | string;
    location?: string;
    extracted_skills?: string[];
  };
}

export interface MatchFilters {
  minScore?: number;
  maxScore?: number;
  experience_level?: string;
  remote?: boolean;
  salaryMin?: number;
  salaryMax?: number;
  location?: string;
  sortBy?: 'match' | 'salary' | 'newest' | 'location';
  page?: number;
  limit?: number;
}

// Store State
interface MatchStoreState {
  matches: JobMatch[];
  bestFitJobs: JobMatch[];
  currentJobMatch: JobMatch | null;
  isLoading: boolean;
  error: string | null;
  successMessage: string | null;
  totalMatches: number;
  currentPage: number;
  
  // Actions
  getJobMatches: (jobId: string) => Promise<JobMatch>;
  getAllMatches: (filters: MatchFilters) => Promise<JobMatch[]>;
  getBestFitJobs: (limit?: number) => Promise<JobMatch[]>;
  clearMessages: () => void;
  resetMatches: () => void;
}

// Create Store
export const useMatchStore = create<MatchStoreState>((set, get) => {
  return {
    matches: [],
    bestFitJobs: [],
    currentJobMatch: null,
    isLoading: false,
    error: null,
    successMessage: null,
    totalMatches: 0,
    currentPage: 1,

    // Get match for single job
    getJobMatches: async (jobId: string) => {
      set({ isLoading: true, error: null });
      
      try {
        const response = await apiClient.post(
          `/api/resume/${jobId}/match`,
          {}
        );

        const match = response.data.data;
        set({
          currentJobMatch: match,
          isLoading: false,
        });

        return match;
      } catch (error: any) {
        const errorMsg = error.response?.data?.message || 'Failed to get job match';
        set({
          error: errorMsg,
          isLoading: false,
        });
        throw error;
      }
    },

    // Get all matches with filters
    getAllMatches: async (filters: MatchFilters) => {
      set({ isLoading: true, error: null });
      
      try {
        const params = new URLSearchParams();
        
        if (filters.minScore) params.append('minScore', filters.minScore.toString());
        if (filters.maxScore) params.append('maxScore', filters.maxScore.toString());
        if (filters.experience_level) params.append('experience_level', filters.experience_level);
        if (filters.remote !== undefined) params.append('remote', filters.remote.toString());
        if (filters.salaryMin) params.append('salaryMin', filters.salaryMin.toString());
        if (filters.salaryMax) params.append('salaryMax', filters.salaryMax.toString());
        if (filters.location) params.append('location', filters.location);
        if (filters.sortBy) params.append('sortBy', filters.sortBy);
        if (filters.page) params.append('page', filters.page.toString());
        if (filters.limit) params.append('limit', filters.limit.toString());

        const response = await apiClient.get(
          `/api/resume/matches/all?${params.toString()}`
        );

        const { matches, total } = response.data.data;
        set({
          matches: matches || [],
          totalMatches: total || 0,
          currentPage: filters.page || 1,
          isLoading: false,
        });

        return matches;
      } catch (error: any) {
        const errorMsg = error.response?.data?.message || 'Failed to get matches';
        set({
          error: errorMsg,
          isLoading: false,
        });
        throw error;
      }
    },

    // Get best fit jobs (AI/ML recommended)
    getBestFitJobs: async (limit = 10) => {
      set({ isLoading: true, error: null });
      
      try {
        const response = await apiClient.get(
          `/api/resume/best-fit?limit=${limit}`
        );

        const bestFitJobs = response.data.data;
        set({
          bestFitJobs: bestFitJobs || [],
          isLoading: false,
        });

        return bestFitJobs;
      } catch (error: any) {
        // If endpoint not ready, fall back to top matches
        try {
          const fallbackResponse = await apiClient.get(
            `/api/resume/matches/all?sortBy=match&limit=${limit}`
          );

          const fallbackJobs = fallbackResponse.data.data.matches;
          set({
            bestFitJobs: fallbackJobs || [],
            isLoading: false,
          });

          return fallbackJobs;
        } catch (fallbackError: any) {
          const errorMsg = fallbackError.response?.data?.message || 'Failed to get best fit jobs';
          set({
            error: errorMsg,
            isLoading: false,
          });
          throw fallbackError;
        }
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
    resetMatches: () => {
      set({
        matches: [],
        bestFitJobs: [],
        currentJobMatch: null,
        isLoading: false,
        error: null,
        successMessage: null,
        totalMatches: 0,
        currentPage: 1,
      });
    },
  };
});
