import React, { useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { LinkedInSyncPanel } from '@/components/admin/LinkedInSyncPanel';
import { useAdminLinkedInStore } from '@/store/adminLinkedInStore';

export const AdminLinkedInSync: React.FC = () => {
  const { getSyncHistory, getStatistics, getKeywords } = useAdminLinkedInStore();

  useEffect(() => {
    // Initialize data on page load
    console.log('[AdminLinkedInSync] Page mounted - initializing data...');
    const token = localStorage.getItem('token');
    console.log('[AdminLinkedInSync] Token present:', !!token);
    
    try {
      console.log('[AdminLinkedInSync] Fetching keywords...');
      getKeywords();
      
      console.log('[AdminLinkedInSync] Fetching sync history...');
      getSyncHistory(10);
      
      console.log('[AdminLinkedInSync] Fetching statistics...');
      getStatistics();
    } catch (error) {
      console.error('[AdminLinkedInSync] Error during initialization:', error);
    }
  }, [getKeywords, getSyncHistory, getStatistics]);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">LinkedIn Job Scraper</h1>
        <p className="text-gray-600 mt-2">
          Manage LinkedIn job scraping, configure keywords, and monitor sync progress
        </p>
      </div>

      <LinkedInSyncPanel />
    </div>
  );
};

export default AdminLinkedInSync;
