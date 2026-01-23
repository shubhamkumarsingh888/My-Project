# LinkedIn Jobs API - Quick Setup Guide

## 🚀 5-Minute Setup

### Step 1: Install Dependencies

```bash
cd /workspaces/My-Project/job-search/JobIntel/backend
npm install
```

### Step 2: Start the Server

```bash
npm run dev
```

You should see:
```
✓ LinkedIn sync scheduler initialized (runs every 6 hours)
✓ Backend listening on http://localhost:5000
```

### Step 3: Test the API

**Search LinkedIn jobs:**
```bash
curl -X POST http://localhost:5000/api/jobs/linkedin/search \
  -H "Content-Type: application/json" \
  -d '{
    "keyword": "JavaScript Developer",
    "location": "India",
    "limit": 10
  }'
```

Expected response:
```json
{
  "success": true,
  "data": {
    "total": 10,
    "saved": 10,
    "jobs": [...]
  }
}
```

---

## 📋 What's Included

### Services
- ✅ `linkedinScraper.ts` - Fetches jobs from LinkedIn
- ✅ `jobTransformer.ts` - Transforms data
- ✅ `linkedinJobService.ts` - Database & business logic
- ✅ `linkedinSyncScheduler.ts` - Auto-sync every 6 hours

### API Routes
- ✅ `POST /api/jobs/linkedin/search` - Search & sync
- ✅ `GET /api/jobs/linkedin` - Get synced jobs
- ✅ `GET /api/jobs/linkedin/:id` - Get single job
- ✅ `POST /api/jobs/linkedin/admin/sync` - Manual sync
- ✅ `POST /api/jobs/linkedin/admin/clear-cache` - Clear cache

### Middleware
- ✅ `admin.ts` - Role-based access control

---

## 🔧 Configuration

### Environment Variables (Already Set)
```env
MONGODB_URI=mongodb://localhost:27017/jobintel
REDIS_URL=redis://localhost:6379
```

### Auto-Sync Schedule
Runs at: 12 AM, 6 AM, 12 PM, 6 PM (Every 6 hours)

Searches for:
- JavaScript Developer
- React Developer
- Node.js Developer
- Full Stack Developer
- Python Developer

---

## 📚 Key Files

```
backend/
├── src/
│   ├── services/linkedin/
│   │   ├── linkedinScraper.ts      ← Core scraper
│   │   ├── jobTransformer.ts       ← Data transformation
│   │   └── linkedinJobService.ts   ← Business logic
│   ├── routes/linkedin.ts           ← API endpoints
│   ├── jobs/linkedinSyncScheduler.ts ← Cron scheduler
│   └── index.ts                    ← (Modified to include scheduler)
├── test-linkedin.ts                ← Test script
├── package.json                    ← (Updated dependencies)
└── LINKEDIN_INTEGRATION_GUIDE.md   ← Full documentation
```

---

## 🧪 Testing

### Test Scraper
```bash
npm run build
ts-node test-linkedin.ts
```

### Test API Endpoint
```bash
# Search
curl -X POST http://localhost:5000/api/jobs/linkedin/search \
  -H "Content-Type: application/json" \
  -d '{"keyword":"JavaScript","location":"India","limit":5}'

# Get from DB
curl http://localhost:5000/api/jobs/linkedin?keyword=JavaScript

# Get single
curl http://localhost:5000/api/jobs/linkedin/<job_id>
```

---

## 📊 Features

✅ **Real-time scraping** - Fetch live LinkedIn jobs  
✅ **Smart caching** - 1 hour TTL  
✅ **Auto-sync** - Every 6 hours  
✅ **Deduplication** - No duplicate jobs  
✅ **Skill extraction** - Auto-detect skills  
✅ **Database persistence** - MongoDB integration  
✅ **Search filters** - Location, salary, experience, job type  
✅ **REST API** - Easy frontend integration  

---

## 🐛 Troubleshooting

### Error: "Cannot find module 'linkedinScraper'"
**Solution:** Make sure you ran `npm install`

### Error: "MongoDB connection failed"
**Solution:** Start MongoDB: `mongod` or check MONGODB_URI

### Error: "LinkedIn blocks requests"
**Solution:**
- Wait a few minutes
- Clear cache: `POST /api/jobs/linkedin/admin/clear-cache`
- Check retry logic in logs

### Jobs not saving to DB
**Check:**
1. MongoDB running
2. Job model exists
3. Logs show "Saved X jobs"

---

## 📈 Next Steps

1. **Frontend Integration**
   - Display jobs in React component
   - Add search filters
   - Show job details

2. **User Features**
   - Save favorite jobs
   - Apply to jobs
   - Track applications

3. **Analytics**
   - Track job searches
   - Popular keywords
   - Salary trends

4. **Additional Sources**
   - Indeed jobs
   - Glassdoor
   - Other job boards

---

## 📖 Full Documentation

See `LINKEDIN_INTEGRATION_GUIDE.md` for:
- Complete API documentation
- Code examples
- Architecture details
- Security considerations
- Performance optimization

---

## ✅ Verification Checklist

After implementation:

- [ ] Dependencies installed (`npm install` completed)
- [ ] Server starts: `npm run dev`
- [ ] API responds: `POST /api/jobs/linkedin/search`
- [ ] Jobs saved to MongoDB
- [ ] Scheduler initialized (check logs)
- [ ] Cache working (test same query twice)
- [ ] Admin routes protected (requires token)
- [ ] Deduplication working (no duplicate jobs)

---

## 🎯 Summary

**What you have now:**
- LinkedIn job scraper integrated into JobIntel
- Full REST API for searching jobs
- Automatic syncing every 6 hours
- Database persistence
- Caching for performance
- Admin controls

**Ready for:**
- Frontend integration
- User job applications
- Job recommendations
- Analytics & insights

---

**Status:** ✅ Ready to Use  
**Last Updated:** January 23, 2026
