# 🏥 Medicare Intelligence — Smart Healthcare Platform

A full-stack Hospital Management System built with **.NET 8**, **ASP.NET Core**, **Entity Framework Core**, **PostgreSQL**, and a **Vanilla JS** frontend.

---

## ✨ Features

| Module | Capabilities |
|---|---|
| 🔐 **Auth** | JWT login/register, role-based access (Admin / Doctor / Patient) |
| 📊 **Dashboard** | Live stats — patients, doctors, appointments, revenue |
| 🧑‍⚕️ **Patients** | CRUD, search, medical history, walk-in support |
| 👨‍⚕️ **Doctors** | Profile cards, specialization filter, availability |
| 📅 **Appointments** | Booking, status workflow (Pending → Confirmed → Completed) |
| 💊 **Prescriptions** | Medication management linked to appointments |
| 🗂️ **Medical Records** | Diagnosis, treatment notes, lab results |
| 💳 **Payments** | Cash/Card/UPI/Insurance, receipt generation |
| 🤖 **AI Chat** | Rule-based assistant + optional OpenAI GPT |

---

## 📁 Project Structure

```
MediCare.Net_Project/
├── backend/
│   ├── MedicareIntelligence.csproj
│   ├── Program.cs                    ← Entry point, middleware, routing
│   ├── appsettings.json              ← DB / JWT / OpenAI config (keep secret!)
│   ├── Controllers/
│   │   ├── AuthController.cs
│   │   ├── DashboardController.cs
│   │   ├── PatientsController.cs
│   │   ├── DoctorsController.cs
│   │   ├── AppointmentsController.cs
│   │   ├── PrescriptionsController.cs
│   │   ├── MedicalRecordsController.cs
│   │   ├── PaymentsController.cs
│   │   └── ChatController.cs
│   ├── Services/
│   │   ├── AuthService.cs
│   │   ├── DashboardService.cs
│   │   ├── PatientService.cs
│   │   ├── DoctorService.cs
│   │   ├── AppointmentService.cs
│   │   ├── PrescriptionService.cs
│   │   ├── MedicalRecordService.cs
│   │   ├── PaymentService.cs
│   │   └── ChatService.cs
│   ├── Models/
│   │   ├── User.cs
│   │   ├── Patient.cs
│   │   ├── Doctor.cs
│   │   ├── Appointment.cs
│   │   ├── Prescription.cs
│   │   ├── MedicalRecord.cs
│   │   ├── Payment.cs
│   │   └── ChatMessage.cs
│   ├── DTOs/                         ← Request / Response DTOs
│   ├── Data/
│   │   └── AppDbContext.cs           ← EF Core context + seed data
│   ├── Middleware/
│   │   └── ExceptionMiddleware.cs
│   └── Migrations/                   ← EF Core auto-generated
│
├── frontend/
│   ├── index.html                    ← Landing page  →  /
│   ├── login.html                    ← Login         →  /login
│   ├── register.html                 ← Register      →  /register
│   ├── app.html                      ← Main app      →  /dashboard
│   ├── patient.html                  ← Patient portal
│   ├── payment.html                  ← Payment       →  /payment
│   ├── receipt.html                  ← Receipt       →  /receipt
│   ├── styles/
│   │   └── main.css
│   ├── js/
│   │   ├── api.js          ← Centralised fetch wrapper
│   │   ├── auth.js         ← JWT handling
│   │   ├── app.js          ← Sidebar + client-side router
│   │   ├── utils.js        ← Shared helpers
│   │   ├── dashboard.js
│   │   ├── patients.js
│   │   ├── doctors.js
│   │   ├── appointments.js
│   │   ├── records.js
│   │   ├── prescriptions.js
│   │   ├── payments.js
│   │   ├── patient-pay.js
│   │   ├── admin.js
│   │   └── chat.js
│   └── assets/
│       └── qr.jpg
│
├── HOW_TO_RUN/
│   ├── SETUP_GUIDE.md
│   ├── start_backend.sh
│   └── start_frontend.sh
│
├── schema.sql          ← Full PostgreSQL schema + seed data
├── .gitignore
└── README.md
```

---

## ⚙️ Prerequisites

| Tool | Version | Link |
|---|---|---|
| .NET SDK | 8.0+ | https://dotnet.microsoft.com/download/dotnet/8.0 |
| PostgreSQL | 14+ | https://www.postgresql.org/download/ |
| dotnet-ef | latest | `dotnet tool install --global dotnet-ef` |
| Python 3 | any | (optional, for standalone frontend server) |

---

## 🚀 Setup Instructions

### 1 — Configure the Database

Edit `backend/appsettings.json` with your PostgreSQL credentials:

```json
{
  "ConnectionStrings": {
    "DefaultConnection": "Host=localhost;Database=medicare;Username=YOUR_DB_USER;Password=YOUR_DB_PASSWORD"
  },
  "Jwt": {
    "Key": "YourSuperSecretKey_AtLeast32Characters!",
    "Issuer": "MedicareIntelligence",
    "Audience": "MedicareIntelligenceUsers",
    "ExpiryHours": 24
  },
  "OpenAI": {
    "ApiKey": "YOUR_OPENAI_API_KEY"
  }
}
```

> The OpenAI key is **optional** — without it the chatbot uses rule-based responses.

### 2 — Create the Database

```bash
psql -U YOUR_DB_USER -c "CREATE DATABASE medicare;"
```

### 3A — Apply EF Core Migrations (Recommended)

```bash
cd backend
dotnet tool install --global dotnet-ef   # first time only
dotnet ef database update
```

### 3B — Alternative: Raw SQL Schema

```bash
psql -U YOUR_DB_USER -d medicare -f schema.sql
```

### 4 — Run the Backend

```bash
cd backend
dotnet run
```

| URL | Description |
|-----|-------------|
| `http://localhost:5000` | App + Frontend (served by backend) |
| `http://localhost:5000/swagger` | Swagger / OpenAPI UI |

### 5 — (Optional) Run Frontend Standalone

```bash
cd frontend
python3 -m http.server 8765
# Open: http://localhost:8765
```

---

## 🔑 Default Login Credentials

| Role | Email | Password |
|------|-------|----------|
| Admin | `admin@hospital.com` | `Admin@123` |
| Doctor | `rajesh@hospital.com` | `Doctor@123` |
| Doctor | `priya@hospital.com` | `Doctor@123` |
| Doctor | `anil@hospital.com` | `Doctor@123` |
| Patient | `mahendra@email.com` | `Patient@123` |
| Patient | `sunita@email.com` | `Patient@123` |
| Demo Patient | `demo@healthapp.com` | `demo123` |
| Demo Doctor | `doctor@healthapp.com` | `doctor123` |

---

## 📡 API Endpoints

### Auth
| Method | Path | Access |
|--------|------|--------|
| POST | `/api/auth/register` | Public |
| POST | `/api/auth/login` | Public |

### Dashboard
| Method | Path | Access |
|--------|------|--------|
| GET | `/api/dashboard` | Authenticated |

### Patients
| Method | Path | Access |
|--------|------|--------|
| GET | `/api/patients` | Admin, Doctor |
| GET | `/api/patients/{id}` | Auth |
| GET | `/api/patients/me` | Patient |
| POST | `/api/patients` | Admin |
| PUT | `/api/patients/{id}` | Auth |
| DELETE | `/api/patients/{id}` | Admin |

### Doctors
| Method | Path | Access |
|--------|------|--------|
| GET | `/api/doctors` | Public |
| GET | `/api/doctors/{id}` | Auth |
| POST | `/api/doctors` | Admin |
| PUT | `/api/doctors/{id}` | Doctor, Admin |
| DELETE | `/api/doctors/{id}` | Admin |

### Appointments
| Method | Path | Access |
|--------|------|--------|
| GET | `/api/appointments` | Auth |
| POST | `/api/appointments` | Auth |
| PUT | `/api/appointments/{id}` | Doctor, Admin |
| DELETE | `/api/appointments/{id}` | Admin |

### Prescriptions
| Method | Path | Access |
|--------|------|--------|
| GET | `/api/prescriptions/patient/{patientId}` | Auth |
| GET | `/api/prescriptions/appointment/{id}` | Auth |
| POST | `/api/prescriptions` | Doctor, Admin |
| PUT | `/api/prescriptions/{id}` | Doctor, Admin |
| DELETE | `/api/prescriptions/{id}` | Admin |

### Medical Records
| Method | Path | Access |
|--------|------|--------|
| GET | `/api/medicalrecords/patient/{id}` | Auth |
| POST | `/api/medicalrecords` | Doctor, Admin |
| PUT | `/api/medicalrecords/{id}` | Doctor, Admin |
| DELETE | `/api/medicalrecords/{id}` | Admin |

### Payments
| Method | Path | Access |
|--------|------|--------|
| GET | `/api/payments` | Admin |
| GET | `/api/payments/{id}` | Auth |
| GET | `/api/payments/appointment/{id}` | Auth |
| POST | `/api/payments` | Auth |
| PATCH | `/api/payments/{id}/status` | Admin |

### AI Chat
| Method | Path | Access |
|--------|------|--------|
| POST | `/api/chat/ask` | Public |

**Request:** `{ "message": "show available doctors", "sessionId": "optional" }`  
**Response:** `{ "reply": "...", "sessionId": "...", "timestamp": "..." }`

---

## 🛡️ Security Notes

- **Never commit `appsettings.json`** with real credentials
- Use dotnet user-secrets in development:
  ```bash
  dotnet user-secrets set "ConnectionStrings:DefaultConnection" "Host=...;..."
  dotnet user-secrets set "Jwt:Key" "your-secret-key"
  ```
- All passwords are hashed with **BCrypt**
- JWT tokens expire after **24 hours** by default

---

## 🧰 Tech Stack

| Layer | Technology |
|-------|-----------|
| Backend | .NET 8 · ASP.NET Core Web API |
| ORM | Entity Framework Core 8 |
| Database | PostgreSQL 14+ |
| Auth | JWT Bearer Tokens |
| Frontend | HTML5 · CSS3 · Vanilla JS (ES Modules) |
| API Docs | Swagger / OpenAPI |
| AI | Rule-based + OpenAI GPT (optional) |
| Password Hashing | BCrypt.Net |

---

## 📄 License

This project is for educational/portfolio purposes.
