# Inventory & Order Management System

Full-stack assessment project: **FastAPI** backend, **React** frontend, **PostgreSQL**, fully containerized with **Docker Compose**.

## Features

- **Products**: CRUD with unique SKU, non-negative stock
- **Customers**: Create, list, view, delete with unique email
- **Orders**: Create with multiple line items, automatic total calculation, stock reduction
- **Business rules**: Blocks orders when stock is insufficient; restores stock on order cancel/delete
- **Dashboard**: Total products, customers, orders, and low-stock alerts (≤ 10 units)

## Tech Stack

| Layer | Technology |
|-------|------------|
| Backend | Python, FastAPI |
| Frontend | React (Vite) |
| Database | PostgreSQL |
| Containers | Docker, Docker Compose |

## Quick Start (Docker)

1. Copy environment file:

```bash
cp .env.example .env
```

2. Edit `.env` and set a strong `POSTGRES_PASSWORD`.

3. Start all services:

```bash
docker compose up --build -d
```

4. Open the app:

- **Frontend**: http://localhost:3000
- **Backend API**: http://localhost:8000
- **API docs**: http://localhost:8000/docs

## Local Development (without Docker)

### Backend

```bash
cd backend
python -m venv .venv
# Windows: .venv\Scripts\activate
pip install -r requirements.txt
# Set DATABASE_URL to your PostgreSQL instance
uvicorn app.main:app --reload --port 8000
```

### Frontend

```bash
cd frontend
npm install
# Create frontend/.env with: VITE_API_URL=http://localhost:8000
npm run dev
```

## API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/products` | Create product |
| GET | `/products` | List products |
| GET | `/products/{id}` | Get product |
| PUT | `/products/{id}` | Update product |
| DELETE | `/products/{id}` | Delete product |
| POST | `/customers` | Create customer |
| GET | `/customers` | List customers |
| GET | `/customers/{id}` | Get customer |
| DELETE | `/customers/{id}` | Delete customer |
| POST | `/orders` | Create order |
| GET | `/orders` | List orders |
| GET | `/orders/{id}` | Get order |
| DELETE | `/orders/{id}` | Cancel/delete order |
| GET | `/dashboard/stats` | Dashboard summary |

## Push Backend Image to Docker Hub

Required for submission.

```bash
docker login
docker build -t YOUR_DOCKERHUB_USERNAME/inventory-backend:latest ./backend
docker push YOUR_DOCKERHUB_USERNAME/inventory-backend:latest
```

Submission link format: `https://hub.docker.com/r/YOUR_DOCKERHUB_USERNAME/inventory-backend`

## Deployment Guide

### 1. Database (PostgreSQL)

Use a free PostgreSQL provider:

- [Neon](https://neon.tech)
- [Supabase](https://supabase.com)
- [Railway](https://railway.app) (PostgreSQL plugin)

Copy the connection string as `DATABASE_URL`.

### 2. Backend (Render recommended)

1. Push this repo to **GitHub**.
2. Create a **Web Service** on [Render](https://render.com).
3. Root directory: `backend`
4. Runtime: **Docker** (use `backend/Dockerfile`) or build command:
   - Build: `pip install -r requirements.txt`
   - Start: `uvicorn app.main:app --host 0.0.0.0 --port $PORT`
5. Environment variables:

| Variable | Example |
|----------|---------|
| `DATABASE_URL` | `postgresql://user:pass@host/db` |
| `CORS_ORIGINS` | `https://your-app.vercel.app` |

6. Note your live API URL, e.g. `https://inventory-api.onrender.com`.

**Alternatives**: Railway, Fly.io (same env vars).

### 3. Frontend (Vercel recommended)

1. Import the GitHub repo on [Vercel](https://vercel.com).
2. Root directory: `frontend`
3. Framework preset: **Vite**
4. Environment variable:

| Variable | Value |
|----------|-------|
| `VITE_API_URL` | Your Render backend URL (no trailing slash) |

5. Deploy and note the live URL.

**Alternative**: Netlify (same `VITE_API_URL` build setting).

### 4. Verify deployment

- Open frontend URL → Dashboard loads counts
- Create a product, customer, and order
- Confirm stock decreases after order
- Confirm insufficient-stock orders show an error

## Submission Checklist

Submit these four items:

- [ ] **GitHub repository** — public repo with `frontend/` and `backend/`
- [ ] **Docker Hub image** — backend image pushed and link shared
- [ ] **Live frontend URL** — Vercel or Netlify
- [ ] **Live backend API URL** — Render, Railway, or Fly.io

## Project Structure

```
inventory-order-management/
├── backend/
│   ├── app/
│   │   ├── main.py
│   │   ├── models.py
│   │   ├── schemas.py
│   │   └── routers/
│   ├── Dockerfile
│   └── requirements.txt
├── frontend/
│   ├── src/
│   ├── Dockerfile
│   └── package.json
├── docker-compose.yml
├── .env.example
└── README.md
```

## License

MIT — for assessment submission.
