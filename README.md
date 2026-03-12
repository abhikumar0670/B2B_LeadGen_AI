# LeadGen AI – B2B Lead Finder, Lead Enrichment & AI SDR Platform

A production-ready AI SaaS application that helps sales teams discover B2B companies, enrich company data using AI, generate personalized outreach emails, and manage leads through a CRM pipeline.

## Tech Stack

**Frontend:** React 18, Tailwind CSS, React Router v6, Axios, Lucide Icons, React Hot Toast  
**Backend:** Node.js, Express.js, REST API, Helmet, Compression, Rate Limiting  
**Database:** MongoDB Atlas with Mongoose ODM  
**Auth:** JWT-based authentication with account lockout, email verification, password reset  
**AI:** OpenAI GPT-3.5 Turbo  
**Email:** Nodemailer with Gmail SMTP  

## Features

- **B2B Lead Finder** – Search companies by industry, location, size, and keywords using AI
- **AI Lead Enrichment** – Enrich company data with AI-powered insights (tech stack, decision makers, news)
- **AI Email Generator** – Generate personalized B2B cold outreach emails and send them directly
- **Lead Scoring** – AI-powered lead scoring (1-100) with detailed breakdown
- **CRM Pipeline** – Kanban-style board with drag-and-drop (mobile responsive)
- **Dashboard Analytics** – Overview of leads, contacts, and meetings with search and filtering
- **Email History** – View all generated and sent emails with status tracking
- **User Settings** – Profile management, password change, email verification
- **CSV Export** – Export leads to CSV
- **Security** – NoSQL injection prevention, input sanitization, account lockout, rate limiting, CORS
- **Password Reset** – Forgot password flow with email-based reset links
- **Email Verification** – Token-based email verification on signup
- **Error Boundary** – Graceful error handling in the frontend
- **Lazy Loading** – Code splitting for optimized page loads
- **Admin Role** – Role-based access control with admin dashboard

## Getting Started

### Prerequisites

- Node.js 18+
- MongoDB Atlas account (or local MongoDB)
- OpenAI API Key
- Gmail account with App Password (for email features)

### Backend Setup

```bash
cd backend
npm install
```

Create a `.env` file (copy from `.env.example`):

```
PORT=5000
MONGODB_URI=mongodb+srv://user:password@cluster.mongodb.net/leadgen-ai
JWT_SECRET=your_strong_64_byte_hex_secret
OPENAI_API_KEY=sk-your-openai-api-key
NODE_ENV=development
FRONTEND_URL=http://localhost:3000
ADMIN_EMAIL=admin@example.com
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=your-email@gmail.com
SMTP_PASS=your-app-password
SMTP_FROM=your-email@gmail.com
```

Generate a strong JWT secret:
```bash
node -e "console.log(require('crypto').randomBytes(64).toString('hex'))"
```

Start the server:
```bash
npm run dev
```

### Frontend Setup

```bash
cd frontend
npm install
npm start
```

The app runs at `http://localhost:3000` and the API at `http://localhost:5000`.

## Project Structure

```
backend/
├── config/         # Database configuration
├── controllers/    # Route handlers (auth, leads, email, pipeline)
├── middleware/      # Auth & admin middleware
├── models/         # Mongoose models with indexes
├── routes/         # Express routes
├── services/       # AI service layer (OpenAI)
├── utils/          # Utilities (email sender)
└── server.js       # Entry point with security middleware

frontend/
├── public/
└── src/
    ├── components/ # Layout, ErrorBoundary
    ├── context/    # Auth context with session management
    ├── pages/      # All page components (13 pages)
    └── services/   # API service with interceptors
```

## API Endpoints

| Method | Endpoint                     | Description               |
|--------|------------------------------|---------------------------|
| POST   | /api/auth/signup             | User registration         |
| POST   | /api/auth/login              | User login (with lockout) |
| GET    | /api/auth/me                 | Get current user          |
| POST   | /api/auth/forgot-password    | Request password reset    |
| POST   | /api/auth/reset-password/:token | Reset password         |
| GET    | /api/auth/verify-email/:token | Verify email address     |
| POST   | /api/auth/resend-verification | Resend verification email |
| PUT    | /api/auth/profile            | Update user profile       |
| PUT    | /api/auth/change-password    | Change password           |
| POST   | /api/leads/search            | AI company search         |
| POST   | /api/leads/enrich            | AI lead enrichment        |
| POST   | /api/leads/save              | Save a lead               |
| GET    | /api/leads                   | Get all leads (paginated) |
| GET    | /api/leads/:id               | Get lead by ID            |
| POST   | /api/leads/score             | AI lead scoring           |
| PUT    | /api/leads/:id/notes         | Update lead notes         |
| DELETE | /api/leads/:id               | Delete a lead             |
| GET    | /api/leads/dashboard         | Dashboard stats           |
| GET    | /api/leads/export            | Export leads to CSV       |
| POST   | /api/ai/generate-email       | AI email generation       |
| POST   | /api/ai/save                 | Save generated email      |
| POST   | /api/ai/send                 | Send email via SMTP       |
| GET    | /api/ai                      | Get email history         |
| GET    | /api/pipeline                | Get pipeline data         |
| POST   | /api/pipeline/update         | Update pipeline stage     |
| GET    | /api/health                  | Health check              |

## Security Features

- **Helmet** – HTTP security headers
- **CORS** – Configured for frontend origin only
- **Rate Limiting** – 100 req/15min general, 15 req/15min for auth
- **Account Lockout** – 5 failed login attempts → 30 min lock
- **NoSQL Injection Prevention** – Regex escaping on all search inputs
- **Input Sanitization** – AI prompt inputs truncated and sanitized
- **JWT Authentication** – Secure token-based auth with 7-day expiry
- **Password Hashing** – bcrypt with salt rounds
- **Compression** – gzip response compression
- **Graceful Shutdown** – SIGTERM/SIGINT handlers
