> **FTN Novi Sad (PSI / E3) — Predmet:** **ODP** — *Osnove distribuiranog programiranja* (Timski projekat)

# PulseGrid

**PulseGrid** is a distributed full-stack esports tournament and team-management platform built with **React + TypeScript**, **Node.js + Express + TypeScript**, and a containerized **MySQL 8 Master + 2 Read-Replica** database cluster orchestrated via **Docker Compose**.

![PulseGrid Database ER Diagram](docs/er-diagram.png)

## Features

- Public catalog of supported games, tournaments, teams, and match brackets.
- JWT + `bcryptjs` authentication with role-based access control (`user` and `admin`).
- Team creation, membership management, player invitations, and tournament registrations.
- Admin dashboard for managing users, games, teams, tournaments, audit logs, and database cluster health.
- **Distributed MySQL 8 Architecture:** 1 Master node for writes (`3306`) and 2 Read-Replica Slave nodes (`3307`, `3308`) with round-robin read routing, automated replication setup (`docker/setup-replication.sh`), and live node health checks.
- Clean **Repository Boundary:** Database schema uses `snake_case` while the TypeScript API/DTOs and React frontend use `camelCase`, mapped explicitly at the repository layer.

## Tech Stack

- **Frontend:** React 19, TypeScript, Vite, TailwindCSS v4, Axios, React Router
- **Backend:** Node.js, Express 5, TypeScript, JWT, `bcryptjs`, `mysql2`, `http-proxy`
- **Database & Infrastructure:** MySQL 8 (Master + 2 Slaves), Docker, Docker Compose

## Project Structure

```text
pulsegrid/
├── client/               # React + TypeScript SPA
├── server/               # Express + TypeScript API & load balancer
├── docker/               # MySQL Master & Slave configs + replication script
├── DB_Upiti.sql          # Relational SQL schema
└── docker-compose.yml    # 3-node MySQL cluster (local dev demo credentials)
```

## Getting Started

### 1. Start the MySQL Cluster (Docker)

```bash
docker-compose up -d
docker cp docker/setup-replication.sh project_master:/setup.sh
docker exec project_master sh -c "tr -d '\r' < /setup.sh > /setup_fixed.sh && sh /setup_fixed.sh"
```

### 2. Configure & Run the Backend

Copy `server/.env.example` to `server/.env` and set your local values (including `JWT_SECRET`):

```bash
cd server
npm install
npm run dev
```

### 3. Configure & Run the Frontend

Copy `client/.env.example` to `client/.env` (e.g., `VITE_API_URL=http://localhost:3000/api/v1/`):

```bash
cd client
npm install
npm run dev
```

## Verification

```bash
cd server && npm run typecheck
cd ../client && npm run build
```
