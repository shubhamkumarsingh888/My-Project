# LinkedIn Auto-Sync Documentation

## Overview

JobIntel includes an automated LinkedIn job synchronization system that continuously updates the job database every **6 hours** without requiring manual intervention.

## How It Works

### Schedule

The LinkedIn auto-sync scheduler runs at fixed intervals:
- **12 AM (00:00)** - Midnight sync
- **6 AM (06:00)** - Morning sync  
- **12 PM (12:00)** - Noon sync
- **6 PM (18:00)** - Evening sync

This ensures the job database stays fresh and up-to-date with the latest LinkedIn job postings throughout the day.

### Automatic Job Sync Process

When the scheduler triggers, the system performs the following steps:

1. **Search LinkedIn** - Queries LinkedIn for jobs based on configured keywords:
   - JavaScript Developer
   - React Developer
   - Node.js Developer
   - Full Stack Developer
   - Python Developer

2. **Fetch Jobs** - Retrieves up to 50 jobs per keyword search from LinkedIn

3. **Transform Data** - Converts LinkedIn job data into the standard JobIntel format

4. **Save to Database** - Stores new jobs and updates existing ones in MongoDB with deduplication

5. **Log Results** - Records the number of jobs fetched and saved with timestamps

### Backend Implementation

**File**: `backend/src/jobs/linkedinSyncScheduler.ts`

```typescript
// Runs every 6 hours at 12 AM, 6 AM, 12 PM, 6 PM
cron.schedule('0 0,6,12,18 * * *', async () => {
  // Sync logic executes automatically
});
```

**Service**: `backend/src/services/linkedin/linkedinJobService.ts`
- `scheduledSyncJob()` - Main sync function that processes all configured keywords
- Handles job fetching, transformation, and database operations
- Includes error handling and detailed logging

## Admin Controls

### Manual Sync Trigger

Admins can trigger an immediate sync anytime via the LinkedIn Sync admin page:
- **URL**: `/admin/linkedin-sync`
- **Button**: "Start Sync"
- **Endpoint**: `POST /api/jobs/linkedin/admin/sync`

### Stop Sync

If an in-progress sync needs to be cancelled:
- **Button**: "Stop Sync" (appears when sync is running)
- **Endpoint**: `POST /api/admin/linkedin/sync/cancel/:syncId`
- Cancels the ongoing sync operation

### Monitor Progress

The admin dashboard shows:
- Current sync status (In Progress / Completed / Failed)
- Jobs processed count
- Jobs added count
- Sync timestamp and duration
- Historical sync logs

## Configuration

### Keywords

Sync keywords are managed in the admin panel and stored in MongoDB:
- Location defaults to "India" but can be customized
- Each keyword can have a specific location
- Keywords can be added/removed by admins

### Advanced Filters (Optional)

The sync can be configured with:
- Job Type (Full-time, Contract, etc.)
- Remote filter (On-site, Remote, Hybrid)
- Salary range
- Experience level
- Date posted filter

## Troubleshooting

### Sync Not Running

1. Check if the scheduler was initialized on server startup
2. Verify the cron job timing matches your timezone
3. Check server logs: `backend/logs/app.log`
4. Ensure MongoDB connection is active

### Sync Failures

1. Review error logs in the admin dashboard
2. Check LinkedIn API/scraper status
3. Verify database connection and space
4. Review error details in console logs

### Performance Optimization

- Syncs run in the background without blocking the server
- Uses job queuing for reliability
- Implements duplicate detection to avoid storing redundant jobs
- Caches results to reduce LinkedIn API calls

## API Endpoints

### Trigger Manual Sync
```
POST /api/jobs/linkedin/admin/sync
Headers: Authorization: Bearer {token}
Response: { success: true, message: "LinkedIn sync completed", data: {...} }
```

### Cancel Active Sync
```
POST /api/admin/linkedin/sync/cancel/:syncId
Headers: Authorization: Bearer {token}
Response: { success: true, message: "Sync cancelled", timestamp: "..." }
```

### Get Sync Statistics
```
GET /api/admin/linkedin/cache-stats
Headers: Authorization: Bearer {token}
Response: { success: true, data: { cacheSize: 123 } }
```

## Monitoring

The scheduler logs all activities:
- **Format**: Structured JSON logs with timestamps
- **Location**: Backend logs directory
- **Info Logged**:
  - Sync start/end times
  - Jobs fetched and saved counts
  - Processing duration
  - Any errors encountered

## Future Enhancements

- [ ] Webhook notifications when sync completes
- [ ] Email alerts for sync failures
- [ ] Configurable schedule (allow custom intervals)
- [ ] Job filtering and deduplication improvements
- [ ] LinkedIn rate limit management
- [ ] Sync queue for managing multiple concurrent syncs
- [ ] Rollback capability for failed syncs

## Summary

The LinkedIn auto-sync is a **fire-and-forget** system that:
- ✅ Runs automatically every 6 hours
- ✅ Requires no manual intervention
- ✅ Can be manually triggered by admins
- ✅ Can be stopped if needed
- ✅ Stores all jobs with deduplication
- ✅ Provides detailed logging and monitoring

Users will see fresh, updated job listings without any extra work!
