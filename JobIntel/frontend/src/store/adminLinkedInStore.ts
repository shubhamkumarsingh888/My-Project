import { create } from 'zustand';
import { apiClient } from '@/services/axiosConfig';

// Types
export interface LinkedInSource {
  id: string;
  keyword: string;
  location?: string;
  active: boolean;
  syncFrequency: 'every_6_hours' | 'every_12_hours' | 'daily' | 'weekly';
  lastSynced?: Date;
  nextSyncDate?: Date;
  jobCount: number;
}

export interface SyncLog {
  syncId: string;
  status: 'pending' | 'in_progress' | 'completed' | 'failed';
  startedAt: Date;
  completedAt?: Date;
  statistics: {
    jobsProcessed: number;
    jobsAdded: number;
    duplicatesFound: number;
    errors: number;
  };
  logs: SyncLogEntry[];
  errors: SyncError[];
}

export interface SyncLogEntry {
  timestamp: Date;
  message: string;
  status: 'info' | 'success' | 'warning' | 'error';
}

export interface SyncError {
  timestamp: Date;
  keyword: string;
  error: string;
}

export interface SyncStatistics {
  totalJobs: number;
  totalSyncs: number;
  completedSyncs: number;
  activeSources: number;
  lastSync?: any;
}

// Store State
interface AdminLinkedInStoreState {
  currentSync: SyncLog | null;
  syncHistory: SyncLog[];
  keywords: LinkedInSource[];
  stats: SyncStatistics | null;
  isLoading: boolean;
  isSyncing: boolean;
  error: string | null;
  successMessage: string | null;
  
  // Actions
  triggerSync: (keywords?: string[]) => Promise<void>;
  getSyncStatus: (syncId: string) => Promise<void>;
  getSyncHistory: (limit?: number) => Promise<void>;
  getKeywords: () => Promise<void>;
  addKeyword: (keyword: string, location?: string) => Promise<void>;
  updateKeyword: (id: string, active: boolean, syncFrequency?: string) => Promise<void>;
  deleteKeyword: (id: string) => Promise<void>;
  getStatistics: () => Promise<void>;
  clearMessages: () => void;
  resetSync: () => void;
}

// Create Store
export const useAdminLinkedInStore = create<AdminLinkedInStoreState>((set, get) => {
  const token = localStorage.getItem('token');

  // Poll for sync status every 2 seconds
  const pollSyncStatus = async (syncId: string) => {
    try {
      const response = await apiClient.get(
        `/api/admin/linkedin/sync/${syncId}`
      );

      const syncLog = response.data.data;
      set({ currentSync: syncLog });

      // Continue polling if still in progress
      if (syncLog.status === 'in_progress') {
        setTimeout(() => pollSyncStatus(syncId), 2000);
      } else {
        // Refresh statistics and history when complete
        await get().getStatistics();
        await get().getSyncHistory(10);
      }
    } catch (error) {
      console.error('Error polling sync status:', error);
    }
  };

  return {
    currentSync: null,
    syncHistory: [],
    keywords: [],
    stats: null,
    isLoading: false,
    isSyncing: false,
    error: null,
    successMessage: null,

    // Trigger sync
    triggerSync: async (keywords?: string[]) => {
      set({ isSyncing: true, error: null });
      
      try {
        const response = await apiClient.post(
          `/api/admin/linkedin/sync`,
          keywords ? { keywords } : {}
        );

        const { syncId } = response.data;
        set({
          successMessage: 'Sync started successfully!',
          isSyncing: false,
        });

        // Start polling for status
        pollSyncStatus(syncId);

        return response.data;
      } catch (error: any) {
        const errorMsg = error.response?.data?.message || 'Failed to trigger sync';
        set({
          error: errorMsg,
          isSyncing: false,
        });
        throw error;
      }
    },

    // Get sync status
    getSyncStatus: async (syncId: string) => {
      set({ isLoading: true, error: null });
      
      try {
        const response = await apiClient.get(
          `/api/admin/linkedin/sync/${syncId}`
        );

        const syncLog = response.data.data;
        set({
          currentSync: syncLog,
          isLoading: false,
        });

        return syncLog;
      } catch (error: any) {
        const errorMsg = error.response?.data?.message || 'Failed to get sync status';
        set({
          error: errorMsg,
          isLoading: false,
        });
        throw error;
      }
    },

    // Get sync history
    getSyncHistory: async (limit = 10) => {
      set({ isLoading: true, error: null });
      
      try {
        const response = await apiClient.get(
          `/api/admin/linkedin/syncs/history?limit=${limit}`
        );

        const history = response.data.data;
        set({
          syncHistory: history || [],
          isLoading: false,
        });

        return history;
      } catch (error: any) {
        const errorMsg = error.response?.data?.message || 'Failed to get sync history';
        set({
          error: errorMsg,
          isLoading: false,
        });
        throw error;
      }
    },

    // Get keywords
    getKeywords: async () => {
      set({ isLoading: true, error: null });
      
      try {
        const response = await apiClient.get(
          `/api/admin/linkedin/sources`
        );

        const keywords = response.data.data;
        set({
          keywords: keywords || [],
          isLoading: false,
        });

        return keywords;
      } catch (error: any) {
        const errorMsg = error.response?.data?.message || 'Failed to get keywords';
        set({
          error: errorMsg,
          isLoading: false,
        });
        throw error;
      }
    },

    // Add keyword
    addKeyword: async (keyword: string, location?: string) => {
      set({ isLoading: true, error: null });
      
      try {
        const response = await apiClient.post(
          `/api/admin/linkedin/sources`,
          { keyword, location }
        );

        const newKeyword = response.data.data;
        set((state) => ({
          keywords: [...state.keywords, newKeyword],
          successMessage: 'Keyword added successfully!',
          isLoading: false,
        }));

        return newKeyword;
      } catch (error: any) {
        const errorMsg = error.response?.data?.message || 'Failed to add keyword';
        set({
          error: errorMsg,
          isLoading: false,
        });
        throw error;
      }
    },

    // Update keyword
    updateKeyword: async (id: string, active: boolean, syncFrequency?: string) => {
      set({ isLoading: true, error: null });
      
      try {
        const payload: any = { active };
        if (syncFrequency) payload.syncFrequency = syncFrequency;

        const response = await apiClient.put(
          `/api/admin/linkedin/sources/${id}`,
          payload
        );

        const updatedKeyword = response.data.data;
        set((state) => ({
          keywords: state.keywords.map((k) =>
            k.id === id ? updatedKeyword : k
          ),
          successMessage: 'Keyword updated successfully!',
          isLoading: false,
        }));

        return updatedKeyword;
      } catch (error: any) {
        const errorMsg = error.response?.data?.message || 'Failed to update keyword';
        set({
          error: errorMsg,
          isLoading: false,
        });
        throw error;
      }
    },

    // Delete keyword
    deleteKeyword: async (id: string) => {
      set({ isLoading: true, error: null });
      
      try {
        await apiClient.delete(
          `/api/admin/linkedin/sources/${id}`
        );

        set((state) => ({
          keywords: state.keywords.filter((k) => k.id !== id),
          successMessage: 'Keyword deleted successfully!',
          isLoading: false,
        }));
      } catch (error: any) {
        const errorMsg = error.response?.data?.message || 'Failed to delete keyword';
        set({
          error: errorMsg,
          isLoading: false,
        });
        throw error;
      }
    },

    // Get statistics
    getStatistics: async () => {
      set({ isLoading: true, error: null });
      
      try {
        const response = await apiClient.get(
          `/api/admin/linkedin/stats`
        );

        const stats = response.data.data;
        set({
          stats,
          isLoading: false,
        });

        return stats;
      } catch (error: any) {
        const errorMsg = error.response?.data?.message || 'Failed to get statistics';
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
    resetSync: () => {
      set({
        currentSync: null,
        syncHistory: [],
        keywords: [],
        stats: null,
        isLoading: false,
        isSyncing: false,
        error: null,
        successMessage: null,
      });
    },
  };
});
