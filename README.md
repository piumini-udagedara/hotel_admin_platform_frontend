# Hotel Admin Platform — Frontend

A React + TypeScript admin dashboard for managing hotels, room types, and rate adjustments. Built with Vite.

## Tech Stack

- **React 18** with TypeScript
- **React Router v6** — client-side routing with protected routes
- **Vite** — dev server & production bundler
- **ESLint 9** (flat config) + **Prettier** — linting & formatting

## Project Structure

```
src/
├── assets/icons/       # SVG icons
├── components/         # Reusable UI components (Button, FormInput, etc.)
├── context/            # Auth context & provider
├── pages/              # Route pages (Login, HotelList, HotelDetail)
├── services/           # API client
├── types/              # TypeScript interfaces
├── styles.css          # Global styles
└── main.tsx            # App entry point
```

## Getting Started

### Prerequisites

- Node.js >= 18
- Backend API running at `http://localhost:8000`

## Setup

### 1. Run Backend

https://github.com/piumini-udagedara/hotel_admin_platform_backend

### 2. Install & Run

```bash
npm install
npm run dev
```

The app starts at **http://localhost:5173**.

## credentials: admin@hotel.com / password123

## Available Scripts

| Script                 | Description                       |
| ---------------------- | --------------------------------- |
| `npm run dev`          | Start Vite dev server with HMR    |
| `npm run build`        | Type-check & build for production |
| `npm run preview`      | Preview the production build      |
| `npm run lint`         | Run ESLint                        |
| `npm run lint:fix`     | Run ESLint with auto-fix          |
| `npm run format`       | Format code with Prettier         |
| `npm run format:check` | Check formatting without changes  |

## Features

- **Authentication** — JWT-based login with protected routes
- **Hotel Management** — Create, view, and delete hotels
- **Room Types** — Add room types with base rates and capacity
- **Rate Adjustments** — Apply price adjustments with effective dates and history tracking
# hotel_admin_platform_frontend
