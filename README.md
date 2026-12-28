# EduTrack

Training institute batch and student management application.

- **Frontend:** React + TypeScript + Vite + Tailwind CSS + TanStack Query + Motion (`edu-track-frontend/`)
- **Backend:** Spring Boot 3.5.9 + MongoDB (`edu-track-backend/`)
- **CI:** GitHub Actions runs backend tests/JAR build and frontend type-check/build on `main` pushes and pull requests (`.github/workflows/ci.yml`).

## Live URLs

- Frontend (Vercel): https://edu-track-gules-nine.vercel.app
- Backend (Render): https://edutrack-backend-x301.onrender.com
- Health check: https://edutrack-backend-x301.onrender.com/health

## API Endpoints

| Method | Path | Description |
| --- | --- | --- |
| `GET` | `/health` | Pings MongoDB (`200` when connected, `503` otherwise) |
| `GET` | `/batches` | List all batches |
| `POST` | `/batches` | Create a batch (clears incoming `id`, defaults `totalStudents` to `0`) |
| `GET` | `/batches/test` | Basic controller check |
| `GET` | `/students` | List all students |
| `GET` | `/students/batch/{batchId}` | List students in a batch |
| `POST` | `/students` | Create a student (clears incoming `id`) |

## Environment Variables

**Backend (`edu-track-backend/.env.example`)**
- `MONGODB_URI`: MongoDB connection string (defaults to `mongodb://localhost:27017/eduTrackDB`)
- `MONGODB_DATABASE`: fallback database name if `MONGODB_URI` omits the path (default: `eduTrackDB`)
- `ALLOWED_ORIGINS`: comma-separated CORS origins (default: `http://localhost:3000`)
- `PORT`: server port (default: `8080`, injected automatically on Render)

**Frontend (`edu-track-frontend/.env.example`)**
- `VITE_API_URL`: backend base URL without trailing slash (default: `http://localhost:8080`)

## Local Development

```bash
# Backend (requires MongoDB on localhost:27017)
cd edu-track-backend
mvn test
mvn spring-boot:run

# Frontend (port 3000)
cd edu-track-frontend
npm ci
cp .env.example .env
npm run dev
```

## Deployment

- **Backend:** Render Blueprint (`render.yaml`) builds `edu-track-backend/Dockerfile` with health check `/health`.
- **Frontend:** Vercel project rooted at `edu-track-frontend/` with SPA rewrites in `vercel.json`.
