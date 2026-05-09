# 🏥 Medicare Intelligence — Complete Setup Guide

> A step-by-step guide to get the full Medicare Hospital Management System running on your machine.

---

## 📋 Table of Contents

1. [Prerequisites](#1-prerequisites)
2. [PostgreSQL Database Setup](#2-postgresql-database-setup)
3. [Backend Setup (.NET 8)](#3-backend-setup-net-8)
4. [Frontend Setup](#4-frontend-setup)
5. [Open the App](#5-open-the-app)
6. [Default Login Credentials](#6-default-login-credentials)
7. [Troubleshooting](#7-troubleshooting)

---

## 1. Prerequisites

Before you begin, make sure you have the following tools installed:

| Tool | Version | Download Link |
|------|---------|---------------|
| .NET SDK | 8.0 or later | https://dotnet.microsoft.com/download/dotnet/8.0 |
| PostgreSQL | 14+ | https://www.postgresql.org/download/ |
| Python | 3.x (for frontend server) | https://www.python.org/downloads/ |

### ✅ Verify Installations

Run the following commands in your terminal to check if everything is installed:

```bash
dotnet --version      # Should show: 8.x.x
psql --version        # Should show: psql (PostgreSQL) 14.x or later
python3 --version     # Should show: Python 3.x.x
```

---

## 2. PostgreSQL Database Setup

### Step 2.1 — Create the database

```bash
psql -U postgres -c "CREATE DATABASE medicare;"
```

> 💡 If prompted, enter your PostgreSQL password (default is usually `root` or `postgres`).

### Step 2.2 — Verify it was created

```bash
psql -U postgres -c "\l"
```

You should see `medicare` in the list of databases.

### Step 2.3 — Update the connection string (if needed)

Open `backend/appsettings.json` and update with your PostgreSQL credentials:

```json
{
  "ConnectionStrings": {
    "DefaultConnection": "Host=localhost;Database=medicare;Username=postgres;Password=root"
  }
}
```

> ⚠️ **Change `Password=root`** to match your actual PostgreSQL password if it's different.

---

## 3. Backend Setup (.NET 8)

### Step 3.1 — Navigate to the backend folder

```bash
cd /Users/mahendra/Desktop/medicare/backend
```

### Step 3.2 — Install EF Core tools (first time only)

```bash
dotnet tool install --global dotnet-ef
```

> If already installed, skip this or run: `dotnet tool update --global dotnet-ef`

### Step 3.3 — Apply database migrations (creates all tables + seed data)

```bash
dotnet ef database update
```

This will:
- Create all tables (Users, Patients, Doctors, Appointments, Prescriptions, MedicalRecords, Payments)
- Insert default seed data (admin, doctors, patients)

### Step 3.4 — Run the backend server

```bash
dotnet run
```

✅ **Expected output:**

```
info: Microsoft.Hosting.Lifetime[14]
      Now listening on: http://localhost:5000
info: Microsoft.Hosting.Lifetime[0]
      Application started. Press Ctrl+C to shut down.
```

The backend API is now running at:
- **API Base:** `http://localhost:5000`
- **Swagger UI:** `http://localhost:5000/swagger`  ← Open this to explore & test all API endpoints

> 🔄 Keep this terminal window open while using the app.

---

## 4. Frontend Setup

Open a **new terminal window** and run:

### Step 4.1 — Navigate to the frontend folder

```bash
cd /Users/mahendra/Desktop/medicare/frontend
```

### Step 4.2 — Start the frontend server

```bash
python3 -m http.server 8765
```

✅ **Expected output:**

```
Serving HTTP on :: port 8765 (http://[::]:8765/) ...
```

> 🔄 Keep this terminal window open while using the app.

---

## 5. Open the App

Now open your browser and visit:

🌐 **http://localhost:8765**

You should see the Medicare login page!

---

## 6. Default Login Credentials

Use these pre-seeded accounts to log in and explore the system:

| Role    | Email                  | Password     | Access Level |
|---------|------------------------|--------------|--------------|
| 🔴 Admin   | admin@hospital.com     | Admin@123    | Full access to everything |
| 🟢 Doctor  | rajesh@hospital.com    | Doctor@123   | Appointments, prescriptions, records |
| 🟢 Doctor  | priya@hospital.com     | Doctor@123   | Appointments, prescriptions, records |
| 🔵 Patient | mahendra@email.com     | Patient@123  | Own appointments, payments |
| 🔵 Patient | sunita@email.com       | Patient@123  | Own appointments, payments |

---

## 7. Troubleshooting

### ❌ `psql: error: connection refused`
- Ensure PostgreSQL is running: `brew services start postgresql` (macOS) or `sudo service postgresql start` (Linux)

### ❌ `dotnet: command not found`
- Download and install .NET 8 SDK from https://dotnet.microsoft.com/download/dotnet/8.0
- Then restart your terminal.

### ❌ `dotnet ef: command not found`
- Run: `dotnet tool install --global dotnet-ef`
- Then add to PATH: `export PATH="$PATH:$HOME/.dotnet/tools"` (add this to your `~/.zshrc`)

### ❌ Backend fails with `password authentication failed`
- Open `backend/appsettings.json`
- Update the `Password=root` to match your actual PostgreSQL password

### ❌ Frontend shows blank page or API errors
- Make sure the backend is running at `http://localhost:5000`
- Check the browser console (F12) for CORS errors
- The frontend expects the backend at exactly port 5000

### ❌ Port already in use
```bash
# Find what's using port 5000:
lsof -i :5000

# Find what's using port 8765:
lsof -i :8765

# Kill the process (replace PID with the number shown):
kill -9 <PID>
```

---

## 🚀 Quick Start Summary

```bash
# Terminal 1 — Backend
cd /Users/mahendra/Desktop/medicare/backend
dotnet ef database update    # First time only
dotnet run

# Terminal 2 — Frontend
cd /Users/mahendra/Desktop/medicare/frontend
python3 -m http.server 8765
```

Then open → **http://localhost:8765** 🎉

---

*Medicare Intelligence — Smart Healthcare Platform*
