# Inventra ERP SaaS

## Structure
- `frontend/` React + Vite + Tailwind UI
- `backend/` Node + Express + MongoDB + Socket.IO API

## Quick Start
1. Backend
```
cd backend
npm install
copy .env.example .env
npm run dev
```
2. Frontend
```
cd frontend
npm install
copy .env.example .env
npm run dev
```

Default URLs
- Frontend: http://localhost:5173
- Backend: http://localhost:5000

## Notes
- JWT authentication and role guards are enforced in routes.
- All collections are scoped by `companyId` for multi-tenancy.
- Soft delete is implemented with `isDeleted` flags.