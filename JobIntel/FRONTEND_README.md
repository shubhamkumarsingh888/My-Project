# JobIntel Frontend - Complete Setup & Development Guide

**Version:** 3.0 (with LinkedIn Scraper Integration UI)  
**Status:** PHASE 2 - Frontend Development (Planned)  
**Last Updated:** January 23, 2026  
**Target Users:** Freshers, Interns, 1-2 Years Experience, Seniors

---

## 📋 Table of Contents

1. [Quick Start](#quick-start)
2. [Project Structure](#project-structure)
3. [Technology Stack](#technology-stack)
4. [Page Architecture](#page-architecture)
5. [Component Library](#component-library)
6. [State Management](#state-management)
7. [API Integration](#api-integration)
8. [Development Workflow](#development-workflow)
9. [User Personas](#user-personas)
10. [UI/UX Guidelines](#uiux-guidelines)

---

## 🚀 Quick Start

### Prerequisites
- **Node.js:** v16+
- **npm/yarn:** Latest
- **Backend:** Running on `http://localhost:3000`

### Installation

```bash
# Navigate to frontend directory
cd frontend

# Install dependencies
npm install

# Copy environment variables
cp .env.example .env

# Update .env:
VITE_API_BASE_URL=http://localhost:3000/api

# Start development server
npm run dev
```

Frontend runs on `http://localhost:5173`

---

## 📁 Project Structure

```
frontend/
├── src/
│   ├── main.tsx                    # App entry point
│   ├── App.tsx                     # Main app component with routes
│   │
│   ├── pages/                      # Full page components
│   │   ├── auth/
│   │   │   ├── LoginPage.tsx       # User login
│   │   │   ├── RegisterPage.tsx    # User signup
│   │   │   └── ResetPassword.tsx   # Password recovery
│   │   │
│   │   ├── user/                   # User (Public) Pages
│   │   │   ├── DashboardPage.tsx           # Home/overview
│   │   │   ├── JobsPage.tsx                # Browse all jobs
│   │   │   ├── JobDetailPage.tsx          # Single job details
│   │   │   ├── AllJobsPage.tsx            # Full job listing
│   │   │   ├── MatchedJobsPage.tsx        # AI matched jobs [ENHANCED]
│   │   │   ├── BestFitJobsPage.tsx        # Top 20 recommendations
│   │   │   ├── ApplicationsPage.tsx       # Applied jobs history
│   │   │   ├── SavedJobsPage.tsx          # Bookmarked jobs
│   │   │   ├── ProfilePage.tsx            # User profile/settings
│   │   │   ├── ResumeUploadPage.tsx       # Resume upload [NEW]
│   │   │   ├── NotificationsPage.tsx      # Alert center
│   │   │   ├── MessagesPage.tsx           # Messaging center
│   │   │   ├── SettingsPage.tsx           # App preferences
│   │   │   └── SkillsPage.tsx             # Manage skills
│   │   │
│   │   └── admin/                  # Admin (Dashboard) Pages
│   │       ├── AdminDashboard.tsx         # Admin home
│   │       ├── AdminJobsPage.tsx          # Job management
│   │       ├── AdminUsersPage.tsx         # User management
│   │       ├── AdminNotificationsPage.tsx # Send notifications
│   │       ├── AdminCrawlersPage.tsx      # Crawler config
│   │       ├── AdminLinkedInSync.tsx      # LinkedIn sync [NEW]
│   │       ├── AdminAnalyticsPage.tsx     # Analytics & reports
│   │       ├── AdminRevenuePanel.tsx      # Revenue tracking
│   │       ├── AdminSettingsPage.tsx      # System settings
│   │       ├── AdminSkillsPage.tsx        # Skill management
│   │       ├── AdminProfileFieldsPage.tsx # Custom fields
│   │       └── AdminReferralsPage.tsx     # Referral program
│   │
│   ├── components/                 # Reusable components
│   │   ├── layout/
│   │   │   ├── Navbar.tsx          # Top navigation
│   │   │   ├── PublicSidebar.tsx   # User sidebar [ENHANCED]
│   │   │   ├── AdminSidebar.tsx    # Admin sidebar [ENHANCED]
│   │   │   ├── Footer.tsx          # Footer
│   │   │   └── ProtectedRoute.tsx  # Auth wrapper
│   │   │
│   │   ├── jobs/
│   │   │   ├── JobCard.tsx         # Job preview card
│   │   │   ├── JobDetailCard.tsx   # Full job details
│   │   │   ├── JobFilterBar.tsx    # Search & filter
│   │   │   ├── JobMatchScore.tsx   # Match percentage [NEW]
│   │   │   ├── ApplyButton.tsx     # Apply action
│   │   │   ├── SaveJobButton.tsx   # Bookmark action
│   │   │   └── SkillsList.tsx      # Display job skills
│   │   │
│   │   ├── resume/
│   │   │   ├── ResumeUpload.tsx    # Upload component [NEW]
│   │   │   ├── ResumeViewer.tsx    # Display resume [NEW]
│   │   │   ├── SkillExtraction.tsx # Show extracted skills [NEW]
│   │   │   └── ResumeJobMatch.tsx  # Match score [NEW]
│   │   │
│   │   ├── admin/
│   │   │   ├── LinkedInSyncPanel.tsx    # Sync status [NEW]
│   │   │   ├── SyncProgress.tsx         # Real-time progress [NEW]
│   │   │   ├── SyncHistory.tsx          # Past syncs [NEW]
│   │   │   ├── JobTable.tsx             # Admin job table
│   │   │   ├── UserTable.tsx            # Admin user table
│   │   │   ├── StatsCard.tsx            # Stat display
│   │   │   └── AnalyticsChart.tsx       # Chart component
│   │   │
│   │   ├── ui/                     # Shadcn UI components
│   │   │   ├── button.tsx
│   │   │   ├── card.tsx
│   │   │   ├── input.tsx
│   │   │   ├── dialog.tsx
│   │   │   ├── tabs.tsx
│   │   │   ├── sidebar.tsx
│   │   │   ├── table.tsx
│   │   │   ├── badge.tsx
│   │   │   ├── alert.tsx
│   │   │   ├── progress.tsx
│   │   │   └── ... (30+ more)
│   │   │
│   │   └── common/
│   │       ├── LoadingSpinner.tsx
│   │       ├── ErrorBoundary.tsx
│   │       ├── EmptyState.tsx
│   │       ├── Pagination.tsx
│   │       └── Breadcrumb.tsx
│   │
│   ├── services/                   # API client & utilities
│   │   ├── api/
│   │   │   ├── authService.ts      # Auth endpoints
│   │   │   ├── jobService.ts       # Job endpoints
│   │   │   ├── userService.ts      # User endpoints
│   │   │   ├── resumeService.ts    # Resume upload [NEW]
│   │   │   ├── matchingService.ts  # Job matching [NEW]
│   │   │   ├── adminService.ts     # Admin endpoints
│   │   │   └── linkedinService.ts  # LinkedIn endpoints [NEW]
│   │   │
│   │   └── utils/
│   │       ├── http.ts             # Axios instance
│   │       ├── formatter.ts        # Data formatting
│   │       └── validator.ts        # Form validation
│   │
│   ├── store/                      # State management (Zustand/Redux)
│   │   ├── authStore.ts            # Auth state
│   │   ├── jobStore.ts             # Job state
│   │   ├── userStore.ts            # User state
│   │   ├── filterStore.ts          # Filter state
│   │   ├── notificationStore.ts    # Notification state
│   │   └── adminStore.ts           # Admin state
│   │
│   ├── hooks/                      # Custom React hooks
│   │   ├── useAuth.ts              # Auth hook
│   │   ├── useJobs.ts              # Job fetching
│   │   ├── useProfile.ts           # User profile
│   │   ├── useFetch.ts             # Generic fetch
│   │   ├── useLocalStorage.ts      # Local storage
│   │   └── useDebounce.ts          # Debounce
│   │
│   ├── types/                      # TypeScript definitions
│   │   ├── models.ts               # Data models
│   │   ├── api.ts                  # API types
│   │   ├── store.ts                # Store types
│   │   └── index.ts
│   │
│   ├── styles/
│   │   ├── globals.css             # Global styles
│   │   ├── tailwind.config.js      # Tailwind config
│   │   └── variables.css           # CSS variables
│   │
│   └── lib/
│       ├── cn.ts                   # Class name utility
│       ├── constants.ts            # App constants
│       └── helpers.ts              # Helper functions
│
├── public/
│   ├── images/
│   ├── icons/
│   └── fonts/
│
├── .env.example
├── .env
├── vite.config.ts
├── tsconfig.json
├── package.json
└── README.md (This file)
```

---

## 💻 Technology Stack

### Core
- **Framework:** React 18+
- **Language:** TypeScript
- **Build Tool:** Vite
- **Routing:** React Router v6
- **State:** Zustand / Redux Toolkit

### UI & Styling
- **CSS Framework:** Tailwind CSS
- **Component Library:** Shadcn UI
- **Icons:** Lucide React
- **Animations:** Framer Motion

### API & Data
- **HTTP Client:** Axios
- **Query Management:** TanStack Query (React Query)
- **Form Handling:** React Hook Form
- **Validation:** Zod

### Development
- **Linting:** ESLint
- **Code Formatting:** Prettier
- **Testing:** Vitest / Jest
- **E2E Testing:** Playwright / Cypress

---

## 📄 Page Architecture

### Public Pages (For All Users)

#### 1. **DashboardPage** - Home Overview
**Purpose:** Welcome screen with quick actions  
**Target Users:** All  
**Components:**
- Welcome banner with user name
- Quick stats (saved jobs, applications, matches)
- Recent matched jobs carousel
- Featured job listings
- CTA buttons (Upload Resume, Browse Jobs)

**User Journey:**
```
Login → Dashboard → Browse Jobs OR Upload Resume
```

---

#### 2. **JobsPage** - Browse & Search
**Purpose:** Discover available job positions  
**Target Users:** All (especially freshers)  
**Features:**
- Search by keyword, location, skills
- Filters:
  - Experience level (Fresher, Junior, Mid, Senior)
  - Salary range
  - Job type (Full-time, Internship, Contract)
  - Remote status (Remote, Hybrid, Onsite)
  - Company type
  - Tech stack
- Sort options (Recent, Salary, Match Score)
- Pagination (20 jobs per page)

**Components:**
- JobFilterBar (Advanced filters)
- JobCard (Compact preview)
- Pagination

**For Freshers:**
- Highlight "Fresher" level jobs
- Show internship positions
- Emphasize training opportunities
- Lower salary expectations

---

#### 3. **JobDetailPage** - Full Job Information
**Purpose:** Detailed job view with apply option  
**Target Users:** All  
**Content:**
- Job title, company logo, location
- Full description
- Requirements (organized by priority)
- Responsibilities
- Salary range (if available)
- Experience level required
- Skills (with match score from user's resume) [NEW]
- Company info (if linked)
- Similar jobs
- Apply button

**Match Features [NEW]:**
- Show "Your Skills Match: 85%"
- Highlight matched skills ✓
- Show missing skills (learn paths)
- Resume match score

**Actions:**
- Apply to job (LinkedIn)
- Save job (bookmark)
- Share job
- Report job

---

#### 4. **MatchedJobsPage** - AI Recommendations
**Purpose:** Personalized job matches  
**Target Users:** All (core feature)  
**Features:**
- Shows jobs matched by AI
- Sorts by match score (highest first)
- Shows why job was matched:
  - "Matches 5 of your skills"
  - "In your preferred location"
  - "Within your salary range"
- Filter by score (60%+, 70%+, 80%+)
- Load more pagination

**Algorithm:**
```
AI analyzes:
- User skills
- User preferences (location, salary, remote)
- User experience level
- Job requirements & skills
→ Calculates match score (0-100)
→ Shows top matches
```

---

#### 5. **BestFitJobsPage** - Top 20 Recommendations
**Purpose:** Curated best opportunities  
**Target Users:** All (premium feature)  
**Content:**
- Top 20 personally recommended jobs
- Highest match scores (70%+)
- Detailed reason cards showing:
  - Matched skills
  - Salary fit
  - Location fit
  - Experience fit
- Rich job cards with full details

---

#### 6. **ResumeUploadPage** - Upload & Extract [NEW]
**Purpose:** Extract skills & experience from resume  
**Target Users:** All (required for matching)  
**Features:**
- Drag & drop upload
- Supported: PDF, DOCX
- Progress bar
- Extracted data display:
  - Skills found
  - Experience years
  - Education
  - Certifications
- Edit/confirm extracted data
- Re-upload option

**Process:**
```
User uploads Resume
    ↓
Backend parses file
    ↓
Extracts: skills, experience, education
    ↓
Shows extracted data
    ↓
User confirms
    ↓
Saves to profile
    ↓
Re-runs matching algorithm
    ↓
Shows updated recommendations
```

---

#### 7. **ApplicationsPage** - Applied Jobs History
**Purpose:** Track all applications  
**Target Users:** All  
**Content:**
- Table/List of applied jobs
- Columns: Job, Company, Applied Date, Status
- Filters: By date, by status
- Status types:
  - Applied (on LinkedIn)
  - Viewed
  - Screening
  - Interview
  - Rejected
  - Offer
- Actions: View details, withdraw application

---

#### 8. **SavedJobsPage** - Bookmarked Jobs
**Purpose:** Review favorite jobs  
**Target Users:** All  
**Features:**
- Grid/List view toggle
- Sort by: Recent, Salary, Match Score
- Filter by: Experience level, salary range
- Create collections (folders)
- Share saved collection
- Bulk actions

---

#### 9. **ProfilePage** - User Profile & Preferences
**Purpose:** Manage user account and preferences  
**Target Users:** All  
**Sections:**
- **Basic Info**
  - Name, email, phone
  - Profile photo
  - Bio/headline

- **Career Info**
  - Current role
  - Experience years
  - Career level (Fresher/Junior/Mid/Senior)
  - Current company

- **Preferences**
  - Target roles
  - Target locations
  - Preferred tech stack
  - Preferred domains (Finance, Healthcare, etc.)
  - Work mode (Remote/Hybrid/Onsite)
  - Salary expectations

- **Skills**
  - Add/remove skills
  - Skill level (Beginner/Intermediate/Expert)
  - Endorsements

---

### Admin Pages (For Admins Only)

#### 1. **AdminLinkedInSync** - LinkedIn Sync Management [NEW]
**Purpose:** Manage LinkedIn job scraping  
**Target Users:** Admins  
**Features:**
- Trigger manual sync button
- Real-time sync progress:
  - Jobs processed: 450/500
  - Jobs added: 400
  - Duplicates: 50
  - Duration: 15 minutes
  - Status: In Progress → Completed
- Sync history table:
  - Date, duration, jobs added, status
- Configure sources:
  - Keywords being tracked
  - Sync frequency (hourly, 6-hourly, daily)
  - Active/inactive toggle
  - Add new keywords
  - View logs

---

## 🎨 Component Library

### Job Components

```typescript
// JobCard - Compact preview
<JobCard
  job={job}
  matchScore={85}
  onApply={() => {}}
  onSave={() => {}}
  highlightedSkills={['React', 'TypeScript']}
/>

// JobDetailCard - Full details
<JobDetailCard
  job={job}
  userSkills={userSkills}
  onApply={() => {}}
  onSave={() => {}}
/>

// JobMatchScore - Show match percentage
<JobMatchScore
  score={85}
  matchedSkills={['React', 'TypeScript']}
  totalSkills={['React', 'TypeScript', 'Node.js', 'MongoDB']}
/>

// JobFilterBar - Advanced search
<JobFilterBar
  onFilter={(filters) => {}}
  experienceLevels={['Fresher', 'Junior', 'Mid', 'Senior']}
  minSalary={0}
  maxSalary={2000000}
/>
```

### Resume Components [NEW]

```typescript
// ResumeUpload - File upload
<ResumeUpload onUploadSuccess={(resume) => {}} />

// SkillExtraction - Show extracted skills
<SkillExtraction
  skills={['React', 'JavaScript', 'TypeScript']}
  onConfirm={() => {}}
/>

// ResumeJobMatch - Match score display
<ResumeJobMatch
  jobId={jobId}
  matchScore={85}
  matchedSkills={['React', 'TypeScript']}
  missingSkills={['Kubernetes', 'Docker']}
/>
```

### Admin Components [NEW]

```typescript
// LinkedInSyncPanel - Main sync control
<LinkedInSyncPanel
  onTriggerSync={() => {}}
  currentSync={syncData}
  syncHistory={history}
/>

// SyncProgress - Real-time progress
<SyncProgress
  processed={450}
  added={400}
  duplicates={50}
  status="in_progress"
  duration={1200}
/>

// SyncHistory - Past syncs table
<SyncHistory syncs={syncLogs} />
```

---

## 🎯 State Management

### Zustand Store Example

```typescript
// stores/jobStore.ts
import { create } from 'zustand';

export const useJobStore = create((set) => ({
  jobs: [],
  matched Jobs: [],
  filters: {},
  
  setJobs: (jobs) => set({ jobs }),
  setMatchedJobs: (jobs) => set({ matchedJobs: jobs }),
  setFilters: (filters) => set({ filters }),
  
  fetchJobs: async (query) => {
    const data = await jobService.getJobs(query);
    set({ jobs: data });
  }
}));
```

---

## 🔗 API Integration

### Service Examples

```typescript
// services/api/jobService.ts
export const jobService = {
  getJobs: (filters) => api.get('/jobs', { params: filters }),
  getJobById: (id) => api.get(`/jobs/${id}`),
  applyJob: (jobId) => api.post(`/jobs/${jobId}/apply`),
  getMatched: (userId) => api.get(`/jobs/matched`),
  
  // Resume matching [NEW]
  getResumeMatch: (jobId) => api.get(`/resume/${jobId}/match`),
};

// services/api/resumeService.ts [NEW]
export const resumeService = {
  upload: (file) => {
    const formData = new FormData();
    formData.append('file', file);
    return api.post('/resume/upload', formData);
  },
  getResume: () => api.get('/resume'),
  matchWithJob: (jobId) => api.get(`/resume/${jobId}/match`)
};
```

---

## 👥 User Personas

### 1. **Fresher (0 years experience)**
**Needs:**
- Internship/entry-level jobs
- Training & learning opportunities
- Skill validation (certifications)
- Mentorship
- Lower salary expectations

**UX Adaptations:**
- Highlight "Internship" label on jobs
- Show "Fresher-friendly" badge
- Provide learning paths for missing skills
- Link to courses/tutorials
- Show company training programs

**Pages Most Used:**
- Dashboard (onboarding)
- JobsPage (filter by Fresher level)
- ResumeUploadPage (show expertise level)
- MatchedJobsPage (recommend best fits)

---

### 2. **Junior (1-3 years experience)**
**Needs:**
- Entry to mid-level roles
- Career growth path
- Skill improvement jobs
- Competitive salary

**UX Adaptations:**
- Show "Junior-friendly" roles
- Highlight skill advancement opportunities
- Show salary trends
- Career progression tips

**Pages Most Used:**
- JobsPage (filter by Junior level)
- MatchedJobsPage (personalized)
- ProfilePage (update experience)
- ApplicationsPage (track progress)

---

### 3. **Mid-Level (3-7 years experience)**
**Needs:**
- Leadership opportunities
- Specialized tech roles
- Better compensation
- Project ownership

**UX Adaptations:**
- Advanced filtering
- Specialized skills highlighting
- Salary benchmarking
- Leadership roles emphasis

---

### 4. **Senior/Lead (7+ years experience)**
**Needs:**
- Executive roles
- Strategic positions
- Architecture roles
- High compensation

**UX Adaptations:**
- Advanced search
- Executive job filtering
- Compensation details
- Leadership/architecture roles

---

## 🎨 UI/UX Guidelines

### Design System

**Colors:**
- Primary: Blue (#2563EB)
- Secondary: Purple (#9333EA)
- Success: Green (#10B981)
- Warning: Amber (#F59E0B)
- Error: Red (#EF4444)

**Typography:**
- Heading: 32px bold
- Subheading: 20px semibold
- Body: 14-16px regular
- Small: 12px regular

**Spacing:**
- Base unit: 8px
- xs: 4px
- sm: 8px
- md: 16px
- lg: 24px
- xl: 32px

### Component States

**Buttons:**
- Default: Gray
- Primary: Blue
- Hover: Darker shade
- Disabled: Gray + opacity
- Loading: Spinner + disabled

**Cards:**
- Default: White + border
- Hover: Shadow + scale
- Active: Border highlight
- Selected: Blue background

**Inputs:**
- Default: Gray border
- Focus: Blue border + shadow
- Error: Red border
- Disabled: Gray + opacity

---

## 📊 Performance Optimization

### Best Practices

1. **Code Splitting:**
   - Split by routes (lazy load pages)
   - Split by features

2. **Image Optimization:**
   - Use WebP format
   - Lazy load images
   - Optimize sizes

3. **State Management:**
   - Keep state minimal
   - Use derived state
   - Avoid unnecessary re-renders

4. **API Calls:**
   - Implement caching
   - Debounce search
   - Batch requests

---

## 🚀 Development Commands

```bash
# Development
npm run dev                # Start dev server
npm run dev:watch        # Watch mode

# Build
npm run build            # Production build
npm run preview          # Preview build

# Testing
npm test                 # Run tests
npm run test:watch      # Watch mode
npm run test:coverage   # Coverage report

# Linting
npm run lint            # Check linting
npm run lint:fix        # Auto-fix issues
npm run format          # Format code

# Type checking
npm run type-check      # TypeScript check
```

---

## 📱 Responsive Design

### Breakpoints
- Mobile: < 640px
- Tablet: 640px - 1024px
- Desktop: > 1024px

### Mobile-First Approach
- Design for mobile first
- Scale up to tablet/desktop
- Test on real devices

---

## 🔐 Security Considerations

- Store JWT in httpOnly cookie
- Validate all inputs
- Sanitize user data
- Use HTTPS
- Implement CSRF protection
- Rate limiting

---

## 📚 Additional Resources

- **Design:** Figma (UI kit in Shadcn)
- **Docs:** `docs/` folder
- **API:** Backend README
- **Components:** Shadcn documentation
- **Styling:** Tailwind CSS docs

---

**Last Updated:** January 23, 2026  
**Current Phase:** 2 (Frontend Development - Planned)  
**Next:** Start Phase 2 after backend Phase 1 completion
