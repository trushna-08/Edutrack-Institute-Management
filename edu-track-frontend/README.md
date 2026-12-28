# EduTrack Frontend

Web frontend for **EduTrack**, a training institute management app for viewing and creating batches and enrolling students. Built against the existing Spring Boot + MongoDB backend with no mock data.

## Tech Stack

- **React 18 + TypeScript + Vite** (dev server locked to port `3000` for backend CORS)
- **Tailwind CSS v3** with design tokens configured in `tailwind.config.ts` and light/dark CSS variables in `src/index.css`
- **React Router v7** with route-level code splitting (`React.lazy` + `Suspense`)
- **TanStack Query v5** for caching, loading/error states, and query invalidation
- **React Hook Form + Zod** for accessible form validation
- **Lucide React** icons

## Prerequisites

- **Node.js 18+** and npm
- **MongoDB** running locally on `localhost:27017` (database: `eduTrackDB`)
- **EduTrack Spring Boot backend** running on `http://localhost:8080` (CORS allows `http://localhost:3000`)

## Setup

1. Install dependencies:

   ```bash
   npm install
   ```

2. Configure environment variables:

   ```bash
   cp .env.example .env
   ```

   Update `VITE_API_URL` in `.env` if your backend runs on a different origin (default: `http://localhost:8080`, no trailing slash).

3. Start the development server on `http://localhost:3000`:

   ```bash
   npm run dev
   ```

4. Build for production and type-check:

   ```bash
   npm run typecheck
   npm run build
   ```

   To preview the production build locally on port `3000`:

   ```bash
   npm run preview
   ```

## Pages

- **Home (`/`)**: Public landing page with its own top navbar (collapsible mobile menu), hero, static `"Sample data"` dashboard preview (no API calls), features, how-it-works steps, and footer.
- **Dashboard (`/dashboard`)**: Total batches, active batches, total students (counted from `GET /students`), and the 5 most recently enrolled students.
- **Batches (`/batches`)**: Search by batch name or trainer, filter by status (`Upcoming`, `Active`, `Completed`, `Unknown`), student counts computed from student records, client-side pagination (20/page), and **New batch** side panel/full-screen form (`totalStudents` sent as `0`).
- **Batch Detail (`/batches/:id`)**: Batch info resolved from `GET /batches`, enrolled students from `GET /students/batch/{batchId}`, **Add student** form with batch preselected, and a **Batch not found** state for unknown IDs.
- **Students (`/students`)**: Search by name, email, or phone, filter by batch name (never raw batch IDs), client-side pagination (20/page), and **Add student** form.

## Backend API Used

No extra endpoints are invented or required:

| Method | Path | Purpose |
| ------ | ---- | ------- |
| `GET` | `/batches` | List all batches |
| `POST` | `/batches` | Create a batch (`totalStudents: 0`, omits `id`) |
| `GET` | `/students` | List all students (also used to compute counts) |
| `GET` | `/students/batch/{batchId}` | List students in a specific batch |
| `POST` | `/students` | Create a student (omits `id`) |

All dates are sent in `YYYY-MM-DD` format. Update, delete, login, server-side pagination, and server-side search are intentionally omitted because the backend does not expose them.

## Project Structure

```text
src/
├── components/
│   ├── layout/          # AppShell, Sidebar, MobileNav, PageHeader, ThemeToggle
│   └── ui/              # Button, Input, Select, Table, Card, Modal, Badge, EmptyState, ErrorState, Pagination, Skeleton, Toast
├── features/
│   ├── dashboard/       # DashboardPage
│   ├── batches/         # BatchesPage, BatchDetailPage, BatchForm, batchSchema
│   └── students/        # StudentsPage, StudentForm, studentSchema
├── hooks/
│   ├── useBatchesAndStudents.ts
│   └── usePagination.ts # Reusable 20-row client-side pagination hook
├── lib/
│   ├── api.ts           # Single typed fetch client
│   ├── queryKeys.ts     # TanStack Query key factory
│   ├── theme.tsx        # System-aware light/dark theme provider
│   ├── types.ts         # API domain types
│   └── utils.ts         # Formatting, status normalization, safe helpers
├── App.tsx              # Router, code splitting, QueryClient & providers
├── index.css            # Design token CSS variables & reduced-motion rules
└── main.tsx
```

## Deployment (MongoDB Atlas + Render + Vercel)

1. **Database — MongoDB Atlas (free M0 cluster)**
   - Create a cluster, add a database user, allow network access (`0.0.0.0/0` for Render), and copy the connection string including `/eduTrackDB`:
     ```text
     mongodb+srv://<user>:<password>@<cluster>.mongodb.net/eduTrackDB?retryWrites=true&w=majority
     ```

2. **Backend — Render (Docker)**
   - Push `C:\Users\trush\edu-track-backend` to a GitHub repository.
   - In Render: **New → Blueprint** (uses `render.yaml`) or **New → Web Service → Docker**.
   - Set environment variables:
     - `MONGODB_URI`: your MongoDB Atlas connection string
     - `ALLOWED_ORIGINS`: your Vercel URL (e.g. `https://your-app.vercel.app`) — add `http://localhost:3000` separated by a comma if needed
   - Copy the deployed Render URL (e.g. `https://edutrack-backend.onrender.com`). Health check: `/batches/test`.

3. **Frontend — Vercel**
   - Push `C:\Users\trush\edu-track-frontend` to GitHub (or run `vercel --prod` from the folder).
   - `vercel.json` is already configured for SPA route rewrites (`/dashboard`, `/batches`, `/batches/:id`, `/students`).
   - Set environment variable in Vercel:
     - `VITE_API_URL`: your Render backend URL (no trailing slash, e.g. `https://edutrack-backend.onrender.com`)
   - Redeploy Vercel after setting `VITE_API_URL`, and make sure `ALLOWED_ORIGINS` on Render matches the exact Vercel URL.

## Notes

- Student counts are **always** derived from student records (`GET /students` or `GET /students/batch/{batchId}`) rather than `batch.totalStudents`.
- Any `null`, empty, or unexpected field values from MongoDB are handled safely; unknown batch statuses display as `Unknown`.
- Theme follows the system preference by default, with a manual Light / Dark / System toggle saved to `localStorage`.
