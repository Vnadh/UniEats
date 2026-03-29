# UniEats

UniEats is a full-stack university food ordering app with:

- `frontend/`: Next.js app
- `backend/`: Express API
- `prisma/`: PostgreSQL schema

## About The Project

UniEats is built for a university food ordering workflow where students can browse meals, place orders, make payments, and leave reviews, while restaurant owners can publish menu items and manage incoming orders.

The project combines a Next.js frontend with an Express and Prisma backend, using PostgreSQL for persistence and JWT-based authentication for secure login sessions.

## Core Features

### Authentication and Login

- Users can register as either `STUDENT` or `OWNER`
- Login is handled through the backend using email and password
- Passwords are hashed with `bcrypt` before being stored
- After successful login, the backend returns a JWT token
- The frontend stores that token and sends it in the `Authorization` header for protected requests
- The `/api/auth/me` route is used to fetch the currently logged-in user

### Student Features

- Browse available menu items
- Add items to cart
- Place food orders
- Make mock payments
- View order history and order status
- Leave ratings and reviews for menu items

### Owner Features

- Create menu items
- Update or delete their own menu items
- View incoming customer orders
- Update order status as orders move through the workflow

### Order and Payment Flow

- A student places an order by selecting menu items and quantities
- The backend calculates the total amount and creates the order
- Payments are created against orders using the payments API
- Reviews can be added after interacting with menu items

## Tech Stack

- Frontend: Next.js, React, TypeScript
- Backend: Express, Prisma, JWT, bcrypt, Zod
- Database: PostgreSQL

## Prerequisites

- Node.js 18+
- npm
- PostgreSQL running locally

## How To Run

### 1. Install dependencies

From the project root:

```bash
npm install
cd backend && npm install
cd ../frontend && npm install
```

### 2. Configure environment variables

This project uses:

- root `.env` for Prisma commands
- `backend/.env` for the Express backend
- `frontend/.env.local` for the Next.js frontend

This repo already contains local env files:

- `.env`
- `backend/.env`
- `frontend/.env.local`

Update them if your local setup is different.

`.env`

```env
DATABASE_URL="postgresql://postgres:your_password@localhost:5432/unieats?schema=public"
JWT_SECRET="your-super-secret-jwt-key-change-this-in-production"
PORT=5000
NODE_ENV=development
NEXT_PUBLIC_API_URL="http://localhost:5000"
```

`backend/.env`

```env
DATABASE_URL="postgresql://postgres:your_password@localhost:5432/unieats?schema=public"
JWT_SECRET="your-super-secret-jwt-key-change-this-in-production"
PORT=5000
NODE_ENV=development
```

`frontend/.env.local`

```env
NEXT_PUBLIC_API_URL=http://localhost:5000
```

### 3. Create the database

Create a PostgreSQL database named `unieats`.

Example:

```bash
createdb unieats
```

If `createdb` is not available, create the database using pgAdmin or `psql`.

### 4. Sync Prisma schema

This project currently includes `prisma/schema.prisma` but does not include checked-in migration files, so the fastest local setup is:

```bash
npx prisma generate
npx prisma db push
```

### 5. Optional: seed demo users and menu items

If your database is connected and PostgreSQL is running, you can populate demo users and menu items with:

```bash
npm run seed
```

This adds multiple student accounts, owner accounts, and menu items for testing.

### 6. Start the backend

Open a terminal:

```bash
cd backend
npm run dev
```

Backend runs at `http://localhost:5000`.

### 7. Start the frontend

Open a second terminal:

```bash
cd frontend
npm run dev
```

Frontend runs at `http://localhost:3000`.

## Quick Start Summary

If PostgreSQL is already running and your env files are correct:

```bash
cd /path/to/UniEats
npm install
cd backend && npm install
cd ../frontend && npm install
cd ..
npx prisma generate
npx prisma db push
npm run seed
cd backend && npm run dev
```

In another terminal:

```bash
cd /path/to/UniEats/frontend
npm run dev
```

## Available Scripts

Root:

```bash
npx prisma generate
npx prisma db push
npx prisma validate
npm run seed
```

Backend:

```bash
cd backend
npm run dev
npm start
```

Frontend:

```bash
cd frontend
npm run dev
npm run build
npm start
npm run lint
```

## API Overview

Main backend routes:

- `POST /api/auth/register`
- `POST /api/auth/login`
- `GET /api/auth/me`
- `GET /api/menu`
- `POST /api/menu`
- `PUT /api/menu/:id`
- `DELETE /api/menu/:id`
- `POST /api/orders`
- `GET /api/orders`
- `GET /api/orders/:id`
- `GET /api/owner/orders`
- `PUT /api/orders/:id/status`
- `POST /api/payments`
- `POST /api/reviews`
- `GET /api/reviews/:menuItemId`

More details are in `backend/API_DOCS.md`.

## Test Credentials

If you run `npm run seed`, these demo users are available:

Students:

- `student@unieats.com` / `student123`
- `alex.student@unieats.com` / `alex123`
- `priya.student@unieats.com` / `priya123`
- `sam.student@unieats.com` / `sam12345`

Owners:

- `owner@unieats.com` / `owner123`
- `owner2@unieats.com` / `owner234`
- `owner3@unieats.com` / `owner345`

More details are in `backend/TEST_CREDENTIALS.md`.

## Project Structure

```text
UniEats/
├── backend/
│   ├── index.js
│   ├── .env
│   └── package.json
├── frontend/
│   ├── app/
│   ├── lib/
│   ├── .env.local
│   └── package.json
├── prisma/
│   └── schema.prisma
└── README.md
```

## Troubleshooting

### Database connection errors

- Make sure PostgreSQL is running
- Make sure PostgreSQL is reachable at `localhost:5432` unless you changed the URL
- Make sure the username and password in `.env` are correct
- Make sure the database in `backend/.env` exists
- Re-run `npx prisma generate`
- Re-run `npx prisma db push`
- Run `npm run seed` only after the database connection works

### Frontend cannot reach backend

- Make sure backend is running on port `5000`
- Check `frontend/.env.local`
- Restart the frontend after changing env vars

### Prisma command uses the wrong database URL

Root Prisma commands load from the root `.env`. Keep the root `.env` and `backend/.env` aligned if you use both.
