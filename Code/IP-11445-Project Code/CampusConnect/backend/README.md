# CampusConnect Backend

Simple Express + Mongoose backend for CampusConnect.

Quick start:

1. Install dependencies

```bash
cd backend
npm install
```

2. Create `.env` (or use `.env.example`) and set `MONGO_URI` and `JWT_SECRET`.

3. Run in development

```bash
npm run dev
```

API endpoints:
- `POST /api/auth/register` { name, email, password }
- `POST /api/auth/login` { email, password }
- `GET /api/auth/me` (requires `Authorization: Bearer <token>`)
