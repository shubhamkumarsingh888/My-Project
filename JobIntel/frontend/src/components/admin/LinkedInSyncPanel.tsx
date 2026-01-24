import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Input } from '@/components/ui/input';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogTitle } from '@/components/ui/alert-dialog';
import {
  Play,
  Pause,
  RotateCcw,
  Plus,
  Trash2,
  Settings,
  CheckCircle2,
  AlertCircle,
  Clock,
  Activity,
  Loader2,
  StopCircle,
} from 'lucide-react';
import { useAdminLinkedInStore } from '@/store/adminLinkedInStore';
import { format } from 'date-fns';

interface LinkedInSyncPanelProps {
  onSyncComplete?: () => void;
}

export const LinkedInSyncPanel: React.FC<LinkedInSyncPanelProps> = ({ onSyncComplete }) => {
  const {
    currentSync,
    syncHistory,
    keywords,
    stats,
    isSyncing,
    isLoading,
    error,
    successMessage,
    triggerSync,
    getKeywords,
    getSyncHistory,
    getStatistics,
    addKeyword,
    deleteKeyword,
    updateKeyword,
    clearMessages,
  } = useAdminLinkedInStore();

  const [addKeywordOpen, setAddKeywordOpen] = useState(false);
  const [newKeyword, setNewKeyword] = useState('');
  const [newLocation, setNewLocation] = useState('');
  const [deleteKeywordId, setDeleteKeywordId] = useState<string | null>(null);

  React.useEffect(() => {
    getKeywords();
    getSyncHistory(5);
    getStatistics();
  }, []);

  const handleTriggerSync = async () => {
    try {
      await triggerSync();
      setTimeout(() => {
        getStatistics();
        getSyncHistory(5);
      }, 5000);
    } catch (err) {
      console.error('Sync failed:', err);
    }
  };

  const handleStopSync = async () => {
    try {
      const token = localStorage.getItem('token');
      if (!currentSync?.syncId) {
        alert('No active sync to stop');
        return;
      }

      const response = await fetch(`/api/admin/linkedin/sync/cancel/${currentSync.syncId}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(token && { Authorization: `Bearer ${token}` })
        }
      });

      if (response.ok) {
        setTimeout(() => {
          getStatistics();
          getSyncHistory(5);
        }, 2000);
      } else {
        alert('Failed to stop sync: ' + response.statusText);
      }
    } catch (err) {
      console.error('Stop sync failed:', err);
      alert('Error stopping sync: ' + (err instanceof Error ? err.message : 'Unknown error'));
    }
  };

  const handleAddKeyword = async () => {
    if (!newKeyword.trim()) {
      alert('Please enter a keyword');
      return;
    }

    try {
      await addKeyword(newKeyword, newLocation);
      setNewKeyword('');
      setNewLocation('');
      setAddKeywordOpen(false);
    } catch (err) {
      console.error('Failed to add keyword:', err);
    }
  };

  const handleDeleteKeyword = async (id: string) => {
    try {
      await deleteKeyword(id);
      setDeleteKeywordId(null);
    } catch (err) {
      console.error('Failed to delete keyword:', err);
    }
  };

  const getSyncStatusColor = (status: string) => {
    switch (status) {
      case 'completed':
        return 'bg-green-100 text-green-800';
      case 'in_progress':
        return 'bg-blue-100 text-blue-800';
      case 'failed':
        return 'bg-red-100 text-red-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const getSyncStatusIcon = (status: string) => {
    switch (status) {
      case 'completed':
        return <CheckCircle2 className="h-4 w-4" />;
      case 'in_progress':
        return <Loader2 className="h-4 w-4 animate-spin" />;
      case 'failed':
        return <AlertCircle className="h-4 w-4" />;
      default:
        return <Clock className="h-4 w-4" />;
    }
  };

  const progressPercent = currentSync
    ? Math.round((currentSync.statistics.jobsProcessed / (currentSync.statistics.jobsProcessed + 100)) * 100)
    : 0;

  return (
    <div className="space-y-6">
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

      {/* Current Sync Status */}
      {currentSync && (
        <Card className="border-blue-200 bg-blue-50">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Activity className="h-5 w-5" />
              Current Sync Status
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <div className="flex justify-between text-sm">
                <span className="font-medium">Progress</span>
                <span>{currentSync.statistics.jobsProcessed} jobs processed</span>
              </div>
              <Progress value={progressPercent} className="h-3" />
              <p className="text-xs text-gray-600">
                Added: {currentSync.statistics.jobsAdded} | Duplicates: {currentSync.statistics.duplicatesFound} | Errors: {currentSync.statistics.errors}
              </p>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <p className="text-xs text-gray-600">Status</p>
                <div className={`flex items-center gap-2 mt-1 px-3 py-1 rounded-full w-fit ${getSyncStatusColor(currentSync.status)}`}>
                  {getSyncStatusIcon(currentSync.status)}
                  <span className="capitalize font-medium">{currentSync.status.replace('_', ' ')}</span>
                </div>
              </div>
              <div>
                <p className="text-xs text-gray-600">Started</p>
                <p className="font-medium text-sm mt-1">
                  {format(new Date(currentSync.startedAt), 'MMM dd, HH:mm')}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Quick Actions */}
      <Card>
        <CardHeader>
          <CardTitle>Quick Actions</CardTitle>
          <CardDescription>Manage LinkedIn job scraper</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex gap-2">
            <Button
              onClick={handleTriggerSync}
              disabled={isSyncing || isLoading}
              className="flex-1 bg-blue-600 hover:bg-blue-700"
            >
              {isSyncing ? (
                <>
                  <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                  Syncing...
                </>
              ) : (
                <>
                  <Play className="h-4 w-4 mr-2" />
                  Start Sync
                </>
              )}
            </Button>
            <Button
              variant="destructive"
              onClick={handleStopSync}
              disabled={!currentSync || currentSync.status !== 'in_progress'}
              className="flex-1"
            >
              <StopCircle className="h-4 w-4 mr-2" />
              Stop Sync
            </Button>
            <Button
              variant="outline"
              disabled={isLoading}
            >
              <RotateCcw className="h-4 w-4 mr-2" />
              Refresh
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Statistics */}
      {stats && (
        <Card>
          <CardHeader>
            <CardTitle>Statistics</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div className="text-center p-3 bg-gray-50 rounded-lg">
                <p className="text-sm text-gray-600">Total Jobs</p>
                <p className="text-2xl font-bold text-blue-600">
                  {typeof stats.totalJobs === 'number' ? stats.totalJobs.toLocaleString() : '0'}
                </p>
              </div>
              <div className="text-center p-3 bg-gray-50 rounded-lg">
                <p className="text-sm text-gray-600">Total Syncs</p>
                <p className="text-2xl font-bold text-green-600">
                  {typeof stats.totalSyncs === 'number' ? stats.totalSyncs : '0'}
                </p>
              </div>
              <div className="text-center p-3 bg-gray-50 rounded-lg">
                <p className="text-sm text-gray-600">Active Sources</p>
                <p className="text-2xl font-bold text-orange-600">
                  {typeof stats.activeSources === 'number' ? stats.activeSources : '0'}
                </p>
              </div>
              <div className="text-center p-3 bg-gray-50 rounded-lg">
                <p className="text-sm text-gray-600">Completed Syncs</p>
                <p className="text-2xl font-bold text-red-600">
                  {typeof stats.completedSyncs === 'number' ? stats.completedSyncs : '0'}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Keywords Management */}
      <Card>
        <CardHeader>
          <div className="flex justify-between items-center">
            <div>
              <CardTitle>Search Keywords</CardTitle>
              <CardDescription>Manage LinkedIn scraping keywords</CardDescription>
            </div>
            <Button
              onClick={() => setAddKeywordOpen(true)}
              size="sm"
              className="bg-blue-600"
            >
              <Plus className="h-4 w-4 mr-1" />
              Add Keyword
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          {keywords.length === 0 ? (
            <p className="text-sm text-gray-600 py-8 text-center">No keywords configured yet</p>
          ) : (
            <div className="space-y-2">
              {keywords.map((keyword) => (
                <div
                  key={keyword.id}
                  className="flex items-center justify-between p-3 border rounded-lg hover:bg-gray-50"
                >
                  <div className="flex-1">
                    <div className="flex items-center gap-2">
                      <span className="font-medium">{keyword.keyword}</span>
                      {keyword.active ? (
                        <Badge className="bg-green-100 text-green-800">Active</Badge>
                      ) : (
                        <Badge variant="outline" className="text-gray-600">Inactive</Badge>
                      )}
                    </div>
                    <p className="text-xs text-gray-600 mt-1">
                      {keyword.jobCount} jobs | Last: {keyword.lastSynced ? format(new Date(keyword.lastSynced), 'MMM dd') : 'Never'}
                    </p>
                  </div>
                  <div className="flex gap-2">
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => updateKeyword(keyword.id, !keyword.active)}
                      disabled={isLoading}
                    >
                      {keyword.active ? 'Disable' : 'Enable'}
                    </Button>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => setDeleteKeywordId(keyword.id)}
                      className="text-red-600 hover:text-red-700"
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Sync History */}
      {syncHistory.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>Recent Syncs</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              {syncHistory.map((sync) => (
                <div key={sync.syncId} className="flex items-center justify-between p-3 border rounded-lg">
                  <div className="flex items-center gap-3">
                    {getSyncStatusIcon(sync.status)}
                    <div>
                      <p className="font-medium text-sm">
                        {sync.statistics.jobsAdded} jobs added
                      </p>
                      <p className="text-xs text-gray-600">
                        {format(new Date(sync.startedAt), 'MMM dd, HH:mm')}
                      </p>
                    </div>
                  </div>
                  <Badge className={getSyncStatusColor(sync.status)}>
                    {sync.status.replace('_', ' ')}
                  </Badge>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Add Keyword Dialog */}
      <Dialog open={addKeywordOpen} onOpenChange={setAddKeywordOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Add New Keyword</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium mb-1">Keyword</label>
              <Input
                placeholder="e.g., React Developer, Senior Engineer"
                value={newKeyword}
                onChange={(e) => setNewKeyword(e.target.value)}
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Location (Optional)</label>
              <Input
                placeholder="e.g., India, USA, Remote"
                value={newLocation}
                onChange={(e) => setNewLocation(e.target.value)}
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setAddKeywordOpen(false)}>
              Cancel
            </Button>
            <Button onClick={handleAddKeyword} className="bg-blue-600">
              Add Keyword
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation Dialog */}
      <AlertDialog open={deleteKeywordId !== null} onOpenChange={(open) => !open && setDeleteKeywordId(null)}>
        <AlertDialogContent>
          <AlertDialogTitle>Delete Keyword?</AlertDialogTitle>
          <AlertDialogDescription>
            This keyword will no longer be scraped from LinkedIn. This action cannot be undone.
          </AlertDialogDescription>
          <AlertDialogAction
            onClick={() => deleteKeywordId && handleDeleteKeyword(deleteKeywordId)}
            className="bg-red-600 hover:bg-red-700"
          >
            Delete
          </AlertDialogAction>
          <AlertDialogCancel>Cancel</AlertDialogCancel>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
};
