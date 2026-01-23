# LinkedIn Jobs API Integration Guide

## Overview

This document explains how the LinkedIn Jobs API has been integrated into JobIntel to automatically fetch, transform, and persist LinkedIn job listings.

---

## Architecture

### Components

```
LinkedIn API
    ↓
LinkedIn Scraper Service (linkedinScraper.ts)
    ├─ Query Builder
    ├─ Batch Fetcher
    ├─ HTML Parser (Cheerio)
    └─ Cache System (1 hour TTL)
    ↓
Job Transformer (jobTransformer.ts)
    ├─ Salary Parser
    ├─ Skill Extractor
    ├─ Experience Level Detection
    └─ Job Type Classification
    ↓
LinkedIn Job Service (linkedinJobService.ts)
    ├─ Deduplication
    ├─ Database Persistence
    ├─ Company Management
    └─ Search Filtering
    ↓
API Routes (linkedin.ts)
    ├─ POST /api/jobs/linkedin/search
    ├─ GET /api/jobs/linkedin
    ├─ GET /api/jobs/linkedin/:id
    ├─ POST /api/jobs/linkedin/admin/sync
    └─ POST /api/jobs/linkedin/admin/clear-cache
    ↓
Cron Scheduler (linkedinSyncScheduler.ts)
    └─ Runs every 6 hours automatically
```

---

## File Structure

```
backend/
├── src/
│   ├── services/linkedin/
│   │   ├── index.ts                    # Exports
│   │   ├── linkedinScraper.ts         # Core scraper with caching
│   │   ├── jobTransformer.ts          # Transform to JobIntel format
│   │   └── linkedinJobService.ts      # Business logic & DB persistence
│   │
│   ├── routes/
│   │   └── linkedin.ts                # REST API endpoints
│   │
│   ├── jobs/
│   │   └── linkedinSyncScheduler.ts   # Cron scheduler
│   │
│   ├── middleware/
│   │   └── admin.ts                   # Admin role verification
│   │
│   └── index.ts                       # Main app (modified to include LinkedIn scheduler)
│
├── test-linkedin.ts                   # Test script
└── package.json                       # Updated with new dependencies
```

---

## Installation

### 1. Install Dependencies

```bash
cd /workspaces/My-Project/job-search/JobIntel/backend

npm install
# or
yarn install
```

**New dependencies added:**
- `axios@^0.27.2` - HTTP client
- `cheerio@^1.0.0-rc.12` - HTML parser
- `random-useragent@^0.5.0` - Random user agents
- `node-cron@^3.0.2` - Cron job scheduling (already present)

### 2. Verify Environment Setup

Make sure `.env` file has:
```env
MONGODB_URI=mongodb://localhost:27017/jobintel
REDIS_URL=redis://localhost:6379
NODE_ENV=development
```

---

## API Documentation

### 1. Search LinkedIn Jobs and Sync to Database

**Endpoint:** `POST /api/jobs/linkedin/search`

**Request Body:**
```json
{
  "keyword": "JavaScript Developer",
  "location": "India",
  "dateSincePosted": "past week",
  "jobType": "full time",
  "remoteFilter": "remote",
  "salary": 100000,
  "experienceLevel": "entry level",
  "sortBy": "recent",
  "limit": 25,
  "page": 0,
  "has_verification": false,
  "under_10_applicants": false,
  "saveToDatabase": true
}
```

**Response:**
```json
{
  "success": true,
  "message": "LinkedIn job search completed",
  "data": {
    "total": 25,
    "saved": 23,
    "source": "linkedin",
    "jobs": [
      {
        "_id": "65a8f...",
        "title": "Senior JavaScript Developer",
        "company": "TechCorp",
        "location": {
          "city": "Bangalore",
          "country": "India",
          "address": "Bangalore, India"
        },
        "salary": {
          "min": 1000000,
          "max": 1500000,
          "currency": "INR"
        },
        "skills": ["JavaScript", "React", "Node.js"],
        "remote": true,
        "postedDate": "2026-01-23T10:30:00Z",
        "jobUrl": "https://linkedin.com/jobs/view/..."
      }
    ]
  }
}
```

---

### 2. Get Synced LinkedIn Jobs (from DB)

**Endpoint:** `GET /api/jobs/linkedin`

**Query Parameters:**
```
?keyword=JavaScript&location=India&jobType=full-time&remote=true&limit=25&page=0
```

**Response:**
```json
{
  "success": true,
  "data": {
    "jobs": [ /* array of jobs */ ],
    "pagination": {
      "page": 0,
      "limit": 25,
      "total": 1250,
      "pages": 50
    }
  }
}
```

---

### 3. Get Single Job Detail

**Endpoint:** `GET /api/jobs/linkedin/:id`

**Response:**
```json
{
  "success": true,
  "data": {
    "_id": "65a8f...",
    "title": "Senior JavaScript Developer",
    "company": "TechCorp",
    "location": {...},
    "salary": {...},
    "companyId": {
      "_id": "65a8f...",
      "name": "TechCorp",
      "logo": "https://..."
    }
  }
}
```

---

### 4. Admin: Manually Trigger Sync

**Endpoint:** `POST /api/jobs/linkedin/admin/sync`

**Headers:**
```
Authorization: Bearer <jwt_token>
```

**Response:**
```json
{
  "success": true,
  "message": "LinkedIn sync completed",
  "data": {
    "totalFetched": 250,
    "totalSaved": 242,
    "timestamp": "2026-01-23T15:30:00Z"
  }
}
```

---

### 5. Admin: Clear Cache

**Endpoint:** `POST /api/jobs/linkedin/admin/clear-cache`

**Headers:**
```
Authorization: Bearer <jwt_token>
```

**Response:**
```json
{
  "success": true,
  "message": "LinkedIn cache cleared"
}
```

---

### 6. Admin: Get Cache Statistics

**Endpoint:** `GET /api/jobs/linkedin/admin/cache-stats`

**Headers:**
```
Authorization: Bearer <jwt_token>
```

**Response:**
```json
{
  "success": true,
  "data": {
    "cacheSize": 5
  }
}
```

---

## Features

### ✅ Automatic Scheduling

Jobs sync automatically every 6 hours:
- 12:00 AM
- 6:00 AM
- 12:00 PM
- 6:00 PM

Syncs these job titles:
- JavaScript Developer
- React Developer
- Node.js Developer
- Full Stack Developer
- Python Developer

### ✅ Smart Caching

- **1 hour TTL** - Results cached for 1 hour
- **Reduces API hits** - Same query returns cached results
- **Efficient** - Saves bandwidth and time

### ✅ Data Transformation

Automatically extracts:
- **Skills** - JavaScript, React, Node.js, etc. from title
- **Experience Level** - Junior, Senior, Manager, etc.
- **Job Type** - Full-time, Part-time, Contract, etc.
- **Remote Status** - On-site, Remote, Hybrid
- **Salary** - Parsed min/max with currency

### ✅ Deduplication

- Checks if job already exists by `sourceId`
- Updates existing jobs instead of creating duplicates
- Tracks update timestamp

### ✅ Database Persistence

- Saves to MongoDB
- Creates/updates Company records
- Maintains referential integrity

---

## Testing

### 1. Test the Scraper

```bash
cd /workspaces/My-Project/job-search/JobIntel/backend

npm run build
ts-node test-linkedin.ts
```

### 2. Test with cURL

```bash
# Search and sync jobs
curl -X POST http://localhost:5000/api/jobs/linkedin/search \
  -H "Content-Type: application/json" \
  -d '{
    "keyword": "JavaScript Developer",
    "location": "India",
    "limit": 10,
    "saveToDatabase": true
  }'

# Get synced jobs
curl http://localhost:5000/api/jobs/linkedin?keyword=JavaScript

# Get single job
curl http://localhost:5000/api/jobs/linkedin/65a8f...

# Admin sync (requires auth token)
curl -X POST http://localhost:5000/api/jobs/linkedin/admin/sync \
  -H "Authorization: Bearer <token>"
```

### 3. Test in Postman

1. **Collection:** Create new collection named "LinkedIn Jobs"
2. **Requests:**
   - POST Search
   - GET List
   - GET Detail
   - POST Admin Sync

---

## Code Examples

### Using LinkedInScraper Directly

```typescript
import { linkedInScraper } from './services/linkedin';

const jobs = await linkedInScraper.query({
  keyword: 'JavaScript Developer',
  location: 'India',
  limit: 50,
  dateSincePosted: 'past week',
  remoteFilter: 'remote',
});

console.log(`Found ${jobs.length} jobs`);
```

### Using LinkedInJobService

```typescript
import { linkedInJobService } from './services/linkedin';

const result = await linkedInJobService.searchAndSyncJobs({
  keyword: 'React Developer',
  location: 'India',
  limit: 50,
  saveToDatabase: true,
});

console.log(`Saved ${result.saved} jobs to database`);
```

### Searching Database

```typescript
import { linkedInJobService } from './services/linkedin';

const jobs = await linkedInJobService.getLinkedInJobsFromDB({
  title: { $regex: 'JavaScript', $options: 'i' },
  remote: true,
});
```

---

## Troubleshooting

### Issue: LinkedIn returns 429 (Rate Limited)

**Solution:**
- Reduce frequency of requests
- Add more delay between batches
- Use cache effectively
- Schedule at off-peak hours

### Issue: Jobs not saving to database

**Check:**
1. MongoDB is running: `mongodb://localhost:27017`
2. Job model exists: `models/Job.ts`
3. Company model exists: `models/Company.ts`
4. User has permissions

### Issue: Cache not working

**Solution:**
```typescript
// Clear cache manually
linkedInJobService.clearCache();

// Check cache size
const stats = linkedInJobService.getCacheStats();
console.log(stats.cacheSize);
```

### Issue: Scheduler not running

**Check:**
1. `node-cron` is installed
2. Node.js time is synchronized
3. Check logs for initialization message

---

## Performance Optimization

### 1. Batch Processing

Default batch size: 25 jobs
- LinkedIn returns 25 jobs per request
- Adjust `BATCH_SIZE` if needed

### 2. Caching Strategy

```typescript
// Cache hits are instant
const cached = linkedInScraper.query(query); // Returns in <10ms if cached

// Cache miss fetches fresh data
const fresh = linkedInScraper.query(query); // Takes 2-3 seconds
```

### 3. Database Indexing

Recommended indexes (auto-created):
```mongodb
db.jobs.createIndex({ source: 1, sourceId: 1 }, { unique: true });
db.jobs.createIndex({ title: "text", company: "text" });
db.jobs.createIndex({ postedDate: -1 });
```

---

## Security Considerations

### 1. Rate Limiting

- LinkedIn enforces rate limits
- 2-3 second delay between batches
- Exponential backoff on errors

### 2. User Agents

- Random user agents to avoid blocking
- `random-useragent` package rotates them

### 3. Authentication

- Admin endpoints require JWT token
- `isAdmin` middleware verifies role
- No credentials stored in code

### 4. Data Validation

```typescript
// All inputs validated
if (!keyword || keyword.trim() === '') {
  return res.status(400).json({ success: false });
}

// Limit queries to reasonable sizes
const limitNum = Math.min(100, Math.max(1, parseInt(limit) || 25));
```

---

## Monitoring & Logging

### Log Levels

```typescript
logger.info('Starting LinkedIn job search');    // Info level
logger.warn('Error parsing job');               // Warning level
logger.error('Fatal error in job fetching');    // Error level
```

### Sample Logs

```
✅ Fetched 25 jobs from LinkedIn. Total: 25
✅ Updated existing job: Senior JavaScript Developer
✅ Created new company: TechCorp
✓ LinkedIn sync scheduler initialized (runs every 6 hours)
🔄 Starting scheduled LinkedIn job sync
✅ LinkedIn sync completed in 12.34s
```

---

## Roadmap

### Phase 1: ✅ Complete
- [x] Core scraper
- [x] Transformer
- [x] Database persistence
- [x] API routes
- [x] Scheduler

### Phase 2: In Progress
- [ ] Multi-source support (Indeed, Glassdoor)
- [ ] Advanced filtering
- [ ] Search analytics
- [ ] Export to CSV

### Phase 3: Planned
- [ ] Real-time alerts
- [ ] Job quality scoring
- [ ] Salary prediction
- [ ] Company insights

---

## Support

For issues or questions:
1. Check logs: `journalctl -u jobintel-backend.service`
2. Test endpoint: `GET /api/health`
3. Check database: `mongosh`
4. Review documentation: See files in `docs/`

---

**Last Updated:** January 23, 2026  
**Version:** 1.0.0  
**Status:** Production Ready
