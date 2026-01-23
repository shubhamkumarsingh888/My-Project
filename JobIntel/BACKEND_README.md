# JobIntel Backend - Complete Setup & Development Guide

**Version:** 3.0 (with LinkedIn Scraper Integration)  
**Status:** PHASE 1 - Backend Development (In Progress)  
**Last Updated:** January 23, 2026

---

## 📋 Table of Contents

1. [Quick Start](#quick-start)
2. [System Architecture](#system-architecture)
3. [Project Structure](#project-structure)
4. [Technology Stack](#technology-stack)
5. [Database Models](#database-models)
6. [API Routes](#api-routes)
7. [Services & Business Logic](#services--business-logic)
8. [Development Workflow](#development-workflow)
9. [Environment Setup](#environment-setup)
10. [Deployment](#deployment)

---

## 🚀 Quick Start

### Prerequisites
- **Node.js:** v16+
- **MongoDB:** v5+ (local or Atlas)
- **npm/yarn:** Latest

### Installation

```bash
# Navigate to backend directory
cd backend

# Install dependencies
npm install

# Copy environment variables
cp .env.example .env

# Update .env with your values:
# - MONGODB_URI=your_mongodb_connection
# - JWT_SECRET=your_secret_key
# - OPENAI_API_KEY=your_openai_key

# Run database migrations (if any)
npm run migrate

# Seed initial data (optional)
npm run seed

# Start development server
npm run dev
```

Server runs on `http://localhost:3000`

---

## 🏗️ System Architecture

### High-Level Data Flow

```
End User (Frontend)
    ↓
Node.js/Express Server
    ↓
Middleware (Auth, Validation)
    ↓
Controllers (Request Handlers)
    ↓
Services (Business Logic)
    ↓
Models (MongoDB)
    ↓
Database (MongoDB Atlas/Local)
```

### Key Services

1. **Authentication Service** - JWT token generation & validation
2. **Job Matching Service** - AI-powered job recommendations (OpenAI)
3. **Resume Parser Service** - Extract data from PDF/DOCX
4. **LinkedIn Scraper Service** - Fetch & parse jobs from LinkedIn
5. **Notification Service** - Email/WhatsApp/Telegram alerts
6. **Admin Service** - Platform management

---

## 📁 Project Structure

```
backend/
├── src/
│   ├── index.ts                    # Main server entry point
│   ├── config/
│   │   ├── database.ts             # MongoDB connection
│   │   ├── environment.ts          # Environment variables
│   │   └── constants.ts            # App constants
│   │
│   ├── models/                     # MongoDB Schemas (27 models)
│   │   ├── Job.ts                  # Job postings [ENHANCED]
│   │   ├── User.ts                 # User profiles [ENHANCED]
│   │   ├── ParsedResume.ts         # Resume data
│   │   ├── JobMatch.ts             # AI matching results
│   │   ├── LinkedInSource.ts        # LinkedIn sync sources [NEW]
│   │   ├── SyncLog.ts              # Sync operation logs [NEW]
│   │   ├── Application.ts          # Job applications
│   │   ├── SavedJob.ts             # Bookmarked jobs
│   │   ├── Skill.ts                # Skill taxonomy
│   │   ├── Company.ts              # Company info
│   │   └── ... (19+ more models)
│   │
│   ├── controllers/                # Request handlers
│   │   ├── authController.ts
│   │   ├── jobController.ts
│   │   ├── userController.ts
│   │   ├── resumeController.ts     # Resume upload/parsing [ENHANCED]
│   │   ├── linkedinAdminController.ts  # LinkedIn sync management [NEW]
│   │   ├── adminController.ts
│   │   └── ... (more controllers)
│   │
│   ├── routes/                     # API endpoints
│   │   ├── auth.ts
│   │   ├── jobs.ts
│   │   ├── users.ts
│   │   ├── resume.ts               # Resume endpoints
│   │   ├── admin/
│   │   │   ├── index.ts
│   │   │   └── linkedin.ts         # LinkedIn admin [NEW]
│   │   └── ... (more routes)
│   │
│   ├── services/                   # Business logic
│   │   ├── aiJobMatchingService.ts     # AI recommendations
│   │   ├── resumeParserService.ts      # PDF/DOCX parsing
│   │   ├── linkedin/
│   │   │   ├── linkedinScraper.ts      # LinkedIn HTML scraping
│   │   │   ├── linkedinJobService.ts   # Job processing
│   │   │   ├── jobTransformer.ts       # Data extraction [ENHANCED]
│   │   │   └── index.ts
│   │   ├── notifications/
│   │   │   ├── emailService.ts
│   │   │   ├── whatsappService.ts
│   │   │   └── telegramService.ts
│   │   └── ... (more services)
│   │
│   ├── middleware/                 # Express middleware
│   │   ├── auth.ts                 # JWT verification
│   │   ├── errorHandler.ts         # Global error handling
│   │   ├── validation.ts           # Request validation
│   │   └── logging.ts              # Request logging
│   │
│   ├── jobs/                       # Job queue management
│   │   ├── linkedinSyncJob.ts      # LinkedIn sync queue
│   │   └── notificationJob.ts      # Notification queue
│   │
│   ├── utils/
│   │   ├── logger.ts               # Logging utility
│   │   ├── validators.ts           # Data validation
│   │   └── helpers.ts              # Helper functions
│   │
│   └── types/                      # TypeScript type definitions
│       ├── models.ts
│       ├── api.ts
│       └── index.ts
│
├── .env.example                    # Environment template
├── .env                            # Environment variables (git ignored)
├── package.json
├── tsconfig.json
└── README.md (This file)
```

---

## 💻 Technology Stack

### Core
- **Runtime:** Node.js (v16+)
- **Framework:** Express.js (v4.18+)
- **Language:** TypeScript (v5+)

### Database
- **Primary:** MongoDB (v5+)
- **ODM:** Mongoose (v7+)
- **Connection:** MongoDB Atlas or Local

### Authentication & Security
- **Token:** JWT (jsonwebtoken)
- **Hashing:** Bcryptjs
- **Validation:** Joi/Zod
- **CORS:** Express CORS

### AI & ML
- **LLM:** OpenAI API (GPT-4 for job matching)
- **Embeddings:** OpenAI embeddings

### File Processing
- **PDF:** pdfjs-dist
- **DOCX:** docx library
- **CSV:** csv-parse

### Web Scraping
- **HTML Parser:** Cheerio
- **HTTP Client:** Axios
- **Caching:** Node-cache

### Notifications
- **Email:** Nodemailer / SendGrid
- **WhatsApp:** Twilio API
- **Telegram:** Telegram Bot API

### Job Queue
- **Queue System:** Bull (Redis-based)
- **Scheduler:** Node-cron

### Deployment
- **Container:** Docker
- **Cloud:** Render/Heroku/AWS

---

## 🗄️ Database Models (Overview)

### Core Models

| Model | Purpose | Fields |
|-------|---------|--------|
| **User** | User profiles | email, password, skills, preferences, resume |
| **Job** | Job postings | title, description, skills, salary, applyUrl, **extracted_skills** |
| **ParsedResume** | Resume data | skills, experience, education, certifications |
| **JobMatch** | AI matching results | userId, jobId, score, matchedSkills |
| **Application** | Job applications | userId, jobId, status, appliedAt |
| **SavedJob** | Bookmarked jobs | userId, jobId, savedAt |
| **LinkedInSource** | Sync keywords | keyword, lastSynced, jobCount, active |
| **SyncLog** | Sync history | syncId, status, statistics, logs |

### Support Models
- Company, Skill, Source, Notification, Subscription, Payment
- Referral, Analytics, Settings, ProfileField (10+ more)

---

## 🔌 API Routes

### User Routes
```
GET    /api/jobs                      # List all jobs
POST   /api/jobs/search               # Search jobs
GET    /api/jobs/:id                  # Job details
POST   /api/jobs/apply                # Apply to job
GET    /api/jobs/matched              # AI matched jobs
GET    /api/jobs/best-fit             # Top recommendations

GET    /api/user/profile              # User profile
PUT    /api/user/profile              # Update profile
POST   /api/user/skills               # Update skills
GET    /api/user/resume               # Get resume

POST   /api/resume/upload             # Upload resume
GET    /api/resume/:jobId/match       # Match resume to job

GET    /api/saved-jobs                # Bookmarked jobs
POST   /api/saved-jobs/:jobId         # Save job
DELETE /api/saved-jobs/:jobId         # Remove from saved

GET    /api/applications              # My applications
```

### Admin Routes
```
GET    /api/admin/stats               # Dashboard statistics
GET    /api/admin/jobs                # Job management
POST   /api/admin/jobs                # Create job
PUT    /api/admin/jobs/:id            # Update job
DELETE /api/admin/jobs/:id            # Delete job

GET    /api/admin/users               # User management
PUT    /api/admin/users/:id           # Update user
DELETE /api/admin/users/:id           # Deactivate user

GET    /api/admin/skills              # Skill taxonomy
POST   /api/admin/skills              # Add skill
PUT    /api/admin/skills/:id          # Update skill

POST   /api/admin/linkedin/sync       # Trigger LinkedIn sync
GET    /api/admin/linkedin/sync/:id   # Sync status
GET    /api/admin/linkedin/sources    # List sync sources
POST   /api/admin/linkedin/sources    # Create source
DELETE /api/admin/linkedin/sources/:id # Delete source
```

### Auth Routes
```
POST   /api/auth/register             # Create account
POST   /api/auth/login                # Login
POST   /api/auth/logout               # Logout
POST   /api/auth/refresh              # Refresh token
POST   /api/auth/forgot-password      # Reset password
```

---

## 🔧 Services & Business Logic

### 1. AI Job Matching Service
**File:** `services/aiJobMatchingService.ts`

```typescript
// Get best fit jobs for user
getBestFitJobs(userId: string, limit: number): Promise<JobMatch[]>

// Paginated results
getBestFitJobsPaginated(userId: string, page: number, limit: number)

// Calculate match score
calculateMatchScore(user: User, job: Job): Promise<number>
```

**Algorithm:**
- OpenAI analyzes user skills vs job requirements
- Returns match score (0-100)
- Stores results in JobMatch collection
- Runs nightly for all users

---

### 2. Resume Parser Service
**File:** `services/resumeParserService.ts`

```typescript
// Parse PDF or DOCX
parseResume(filePath: string): Promise<ParsedResumeData>

// Extract skills
extractSkills(text: string): string[]

// Extract experience
extractExperience(text: string): WorkExperience[]

// Extract education
extractEducation(text: string): Education[]
```

**Supported Formats:**
- PDF (pdfjs-dist)
- DOCX (docx library)

---

### 3. LinkedIn Scraper Service
**File:** `services/linkedin/linkedinScraper.ts`

```typescript
// Search LinkedIn jobs
searchLinkedInJobsWithFilters(query: SearchQuery): Promise<Job[]>

// Extract skills from description
extractSkills(description: string): string[]

// Parse salary
extractSalaryRange(text: string): { min: number; max: number }

// Get apply URL
extractApplyUrl(jobHtml: string): string

// Cache results (1-hour TTL)
getFromCache(key: string): any
```

**Features:**
- HTML parsing with Cheerio
- Skill extraction & normalization
- Salary range parsing
- Apply URL extraction
- 1-hour caching
- Duplicate detection

---

### 4. Notification Service
**Files:** `services/notifications/*`

```typescript
// Send email
emailService.send(email: string, subject: string, body: string)

// Send WhatsApp
whatsappService.send(phone: string, message: string)

// Send Telegram
telegramService.send(chatId: string, message: string)
```

---

## 🔄 Development Workflow

### 1. Creating a New API Endpoint

**Step 1:** Create controller function
```typescript
// controllers/myController.ts
export const myHandler = async (req: Request, res: Response) => {
  try {
    // Business logic
    res.json({ success: true, data });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
};
```

**Step 2:** Create route
```typescript
// routes/myRoute.ts
router.get('/my-endpoint', authenticateToken, myHandler);
```

**Step 3:** Register in main app
```typescript
// index.ts
app.use('/api/my', myRoute);
```

### 2. Creating a New Model

```typescript
// models/MyModel.ts
import mongoose from 'mongoose';

interface IMyModel extends mongoose.Document {
  name: string;
  createdAt: Date;
}

const MyModelSchema = new mongoose.Schema<IMyModel>({
  name: { type: String, required: true },
  createdAt: { type: Date, default: Date.now }
});

export const MyModel = mongoose.model<IMyModel>('MyModel', MyModelSchema);
```

### 3. Running Services

```bash
# Development mode (with hot reload)
npm run dev

# Production build
npm run build

# Run build
npm start

# Run specific script
npm run seed           # Seed database
npm run migrate        # Run migrations

# Testing
npm test               # Run tests
npm run test:watch    # Watch mode
```

---

## 🔐 Environment Setup

### `.env` File Template

```bash
# Server
PORT=3000
NODE_ENV=development

# Database
MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/jobintel
DB_NAME=jobintel

# Authentication
JWT_SECRET=your_super_secret_key_change_this
JWT_EXPIRE=7d
REFRESH_TOKEN_SECRET=your_refresh_secret

# OpenAI
OPENAI_API_KEY=sk-xxxxxxxxxxxxx
OPENAI_MODEL=gpt-4

# File Upload
UPLOAD_DIR=./uploads
MAX_FILE_SIZE=10485760

# Email (NodeMailer)
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=your_email@gmail.com
SMTP_PASS=your_app_password
EMAIL_FROM=noreply@jobintel.com

# WhatsApp (Twilio)
TWILIO_ACCOUNT_SID=xxxxx
TWILIO_AUTH_TOKEN=xxxxx
TWILIO_PHONE_NUMBER=+1xxxxxxxxxx

# Telegram
TELEGRAM_BOT_TOKEN=xxxxx:xxxxx
TELEGRAM_CHAT_ID=xxxxx

# LinkedIn Scraper
LINKEDIN_API_KEY=xxxxx (optional)
LINKEDIN_CACHE_TTL=3600

# Admin
ADMIN_EMAIL=admin@jobintel.com
ADMIN_PASSWORD=change_this

# Logging
LOG_LEVEL=debug
LOG_FILE=./logs/app.log
```

---

## 🎯 Key Features (Phase 1)

### ✅ Implemented
- User authentication (JWT)
- Job management & search
- AI-powered job matching
- Resume upload & parsing
- Job applications tracking
- Saved jobs (bookmarks)
- Skill taxonomy
- Admin dashboard
- Notification system
- Role-based access control

### 🔄 Phase 1 Additions (In Progress)
- ✅ LinkedIn scraper integration
- ✅ Skill extraction from jobs
- ✅ Salary range parsing
- ✅ Experience level detection
- ✅ Remote work classification
- ✅ Enhanced job matching algorithm
- ✅ Resume-to-job matching
- ✅ Admin LinkedIn sync management
- ✅ Sync logging & monitoring

### 📋 Phase 2 (Frontend)
- Job listing with filters
- Job detail pages with apply
- Matched jobs dashboard
- Resume upload UI
- Job match percentage display
- Admin sync dashboard
- User notifications
- Settings & preferences

---

## 🚀 Deployment

### Docker Deployment

```bash
# Build image
docker build -t jobintel-backend .

# Run container
docker run -p 3000:3000 \
  -e MONGODB_URI=your_uri \
  -e JWT_SECRET=your_secret \
  jobintel-backend
```

### Render Deployment

```bash
# Install Render CLI
npm install -g render

# Deploy
render deploy

# View logs
render logs
```

### Environment-Specific Configs

**Development:**
```bash
NODE_ENV=development
DEBUG=*
MONGODB_URI=mongodb://localhost:27017/jobintel
```

**Staging:**
```bash
NODE_ENV=staging
MONGODB_URI=mongodb+srv://user:pass@staging-cluster.mongodb.net/jobintel
```

**Production:**
```bash
NODE_ENV=production
DEBUG=
MONGODB_URI=mongodb+srv://user:pass@prod-cluster.mongodb.net/jobintel
```

---

## 📚 API Documentation

### Request/Response Format

```typescript
// Success Response
{
  success: true,
  data: {
    // response data
  },
  message?: "Operation completed"
}

// Error Response
{
  success: false,
  error: "Error message",
  code?: "ERROR_CODE"
}
```

### Authentication

All protected routes require Bearer token:

```bash
Authorization: Bearer <jwt_token>
```

### Common Status Codes
- `200` - Success
- `201` - Created
- `400` - Bad request
- `401` - Unauthorized
- `403` - Forbidden
- `404` - Not found
- `500` - Server error

---

## 🐛 Debugging

### Enable Debugging

```bash
# Enable all debug logs
DEBUG=* npm run dev

# Enable specific module
DEBUG=jobintel:* npm run dev
```

### Common Issues

**MongoDB Connection Error**
```
Check MONGODB_URI in .env
Ensure MongoDB service is running
Verify network access (Atlas)
```

**JWT Errors**
```
Token expired → Use refresh endpoint
Invalid signature → Check JWT_SECRET
Missing token → Add Authorization header
```

**LinkedIn Scraper Issues**
```
Check internet connection
Verify Cheerio selectors (LinkedIn layout changes)
Check rate limiting
Review cache settings
```

---

## 📞 Support & Contact

- **Documentation:** See `docs/` folder
- **Issues:** GitHub issues
- **Email:** dev@jobintel.com
- **Slack:** #backend-support

---

## 📄 License

MIT License - See LICENSE file

---

**Last Updated:** January 23, 2026  
**Maintained by:** Development Team  
**Current Phase:** 1 (Backend Development)
