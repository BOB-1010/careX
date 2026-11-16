# ?? CareX — Smart Healthcare Super-App

> A full-stack healthcare delivery platform with AI medicine recommendations, real-time order tracking, and role-based access.

---

## ?? Quick Start

### Prerequisites
- Node.js v18+
- MySQL 8.0+

### 1. Database Setup
Run in MySQL Workbench:
```sql
source E:/Projects/CareX/backend/database.sql
```

### 2. Backend
```bash
cd E:\Projects\CareX\backend
copy .env.example .env     # Edit DB_PASSWORD in .env
npm install
npm run dev                # Runs on http://localhost:5000
```

### 3. Frontend
```bash
cd E:\Projects\CareX\frontend
npm install
npm run dev                # Runs on http://localhost:3000
```

---

## ?? Default Login
| Email | Password | Role |
|---|---|---|
| admin@carex.com | Admin@123 | Admin |

---

## ??? Tech Stack
| Layer | Technology |
|---|---|
| Frontend | React 18, Vite, React Router v6 |
| Styling | Custom CSS (Glassmorphism, Dark Mode) |
| Charts | Chart.js + react-chartjs-2 |
| Backend | Node.js, Express.js |
| Database | MySQL 8 + mysql2 |
| Auth | JWT + bcryptjs |
| Real-time | Socket.io |
| File Upload | Multer |
| Security | Helmet, CORS, express-rate-limit |

---

## ? Features
- ?? JWT Authentication + Role-Based Access Control (Admin / Doctor / Pharmacist / Customer)
- ?? AI Generic Medicine Recommender
- ?? Real-time Order Tracking via Socket.io
- ?? Prescription Upload (image/PDF)
- ?? Admin Analytics Dashboard (Chart.js)
- ?? Medicine Catalog with Search & Filters
- ?? Premium Dark Glassmorphic UI

---

Made with ?? — CareX 2026
