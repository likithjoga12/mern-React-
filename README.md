# HireHub: MERN job portal

A full-stack job portal where recruiters post jobs and review applicants, and candidates search, apply with a resume, and track their application status.

**Stack:** MongoDB, Express, React (Vite), Node.js, JWT, Multer

## Features
- Two roles, candidate and recruiter, with role-based route protection on the API and the UI
- JWT authentication with bcrypt password hashing
- Recruiters: post, close, reopen, and delete jobs; view applicants; move each one through applied, shortlisted, rejected, or hired
- Candidates: search and filter jobs, apply with a PDF or Word resume (2 MB limit), and track status
- Ownership checks: recruiters can only manage their own jobs and applicants
- One application per candidate per job (unique compound index)
- Mongoose `populate` to join jobs, recruiters, and candidates
- Aggregation pipeline for applicant counts per job
- Search, filters, and pagination

## Data model
- `User` (name, email, password, role, companyName)
- `Job` (title, company, location, type, salary, skills, recruiter -> User)
- `Application` (job -> Job, candidate -> User, resume, coverLetter, status)

## API
| Method | Route | Access |
| --- | --- | --- |
| POST | `/api/auth/register`, `/api/auth/login` | Public |
| GET | `/api/auth/me` | Signed in |
| GET | `/api/jobs?q=&location=&type=&page=` | Public |
| GET | `/api/jobs/:id` | Public |
| POST, PUT, DELETE | `/api/jobs`, `/api/jobs/:id` | Recruiter (owner) |
| GET | `/api/jobs/mine` | Recruiter |
| POST | `/api/applications/job/:jobId` (multipart `resume`) | Candidate |
| GET | `/api/applications/mine` | Candidate |
| GET | `/api/applications/job/:jobId` | Recruiter (owner) |
| PATCH | `/api/applications/:id/status` | Recruiter (owner) |

## Run locally
Requires Node 18+ and MongoDB (local or Atlas).

```bash
# 1. API
cd server
cp .env.example .env      # set MONGO_URI and JWT_SECRET
npm install
npm run dev               # http://localhost:5000

# 2. Client (new terminal)
cd client
npm install
npm run dev               # http://localhost:5173
```

## Deploy
- Database: MongoDB Atlas (free tier)
- API: Render or Railway. Set `MONGO_URI`, `JWT_SECRET`, `CLIENT_URL`
- Client: Vercel or Netlify. Point `/api` to your API URL (change `baseURL` in `client/src/api.js`)
- Note: free hosts wipe the `uploads/` folder. For production, store resumes on Cloudinary or S3.

## Ideas to extend
- Cloudinary or S3 resume storage
- Email notifications when status changes
- Candidate profiles and saved jobs
- Tests with Jest and Supertest
- TypeScript, Docker, and a GitHub Actions workflow
