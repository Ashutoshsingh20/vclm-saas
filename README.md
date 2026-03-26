# VCLM - Vendor Contract Lifecycle Manager

Enterprise SaaS platform for managing vendor contracts, tracking renewals, monitoring compliance, and generating analytics dashboards.

## Architecture

### Backend (Node.js + Express)
- **Authentication**: JWT-based with bcrypt password hashing
- **Database**: In-memory store (production-ready for PostgreSQL/MongoDB migration)
- **API Routes**:
  - `/api/auth` - Registration and login
  - `/api/contracts` - CRUD operations, expiry tracking
  - `/api/vendors` - Vendor management and performance metrics
  - `/api/analytics` - Dashboard stats, spending trends, compliance reports
  - `/api/notifications` - Renewal alerts and system notifications

### Frontend (Vanilla JS + Vite)
- **Design**: Premium gradient UI with glassmorphism effects
- **Animations**: Smooth transitions, hover states, fade-in sequences
- **Typography**: Inter font family with custom weight hierarchy
- **Components**: 
  - Stat cards with real-time metrics
  - Contract list with status badges
  - Notification center
  - Sidebar navigation

### Business Logic
- **Contract Lifecycle**: Create, update, delete, track renewals
- **Vendor Performance**: Rating system, contract count, total value
- **Compliance Tracking**: Requirements per contract, audit logs
- **Analytics Engine**: Spending trends, vendor breakdown, expiry forecasting
- **Notification System**: Automated alerts for upcoming renewals

## Installation

```bash
npm install
```

## Run Development

```bash
npm run dev
```

Backend: `http://localhost:3000`  
Frontend: `http://localhost:5173`

## Production Build

```bash
npm run build
```

## Tech Stack
- Node.js 18+
- Express 4
- Vite 5
- JWT Authentication
- Zod Validation
- date-fns
- bcryptjs

## Features
- Multi-tenant architecture
- Role-based access control
- Contract renewal tracking
- Vendor performance analytics
- Compliance monitoring
- Audit logging
- Notification system
- RESTful API design
- Responsive UI with premium animations
