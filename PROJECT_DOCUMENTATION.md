# Medicare Intelligence — Hospital Management System
## Complete Project Documentation

**Project Name:** Medicare Intelligence Hospital Management System  
**Version:** 1.0  
**Technology Stack:** ASP.NET Core 8 · PostgreSQL · Vanilla HTML/CSS/JS  
**Date:** March 2026  
**Author:** Mahendra Patel  

---

# CHAPTER 1: INTRODUCTION

## 1.1 Existing System and Need for System

### Existing System (Manual / Legacy)

Traditional hospital management systems are often fragmented, paper-based, or rely on outdated desktop software. The common problems observed in existing systems include:

- **Paper-Based Records**: Patient records, prescriptions, and appointment registers are maintained manually, making retrieval slow and error-prone.
- **Siloed Information**: Doctor schedules, patient history, lab results, and billing data exist in separate, disconnected systems.
- **No Role-Based Access**: Any staff member may access any record, creating security and privacy risks.
- **Inefficient Appointment Scheduling**: Patients must physically visit or call to book appointments, leading to long queues and double-bookings.
- **Manual Billing**: Payment receipts, invoices, and reimbursement claims are handled manually, increasing errors and delays.
- **Lack of Analytics**: There is no real-time visibility into hospital occupancy, doctor availability, or financial summaries.
- **No Digital Prescriptions**: Doctors write prescriptions by hand; patients may lose them, and pharmacists may misread them.

### Need for the Proposed System

The Medicare Intelligence Hospital Management System addresses all of the above shortcomings by providing:

1. A **unified digital platform** accessible from any browser, on any device.
2. **Role-Based Access Control (RBAC)** so that Patients, Doctors, and Admins each see only what is relevant to them.
3. **Real-time appointment booking** and status management (Pending → Confirmed → Completed / Cancelled).
4. **Digital prescriptions** directly linked to appointments, accessible by patients at any time.
5. **Comprehensive medical records** stored securely in a relational database.
6. **Online payment processing** with full audit trails per appointment.
7. **Dashboard analytics** with live statistics on patients, doctors, appointments, and revenue.
8. **AI Chat Assistant** powered by OpenAI to answer health-related and system queries.

---

## 1.2 Scope of Work

The scope of the Medicare Intelligence HMS covers the following functional areas:

| Module | Scope |
|--------|-------|
| **Authentication & Authorization** | JWT-based login/register, bcrypt password hashing, role enforcement (Patient/Doctor/Admin) |
| **Patient Management** | CRUD operations for patient profiles, blood group, contact, medical history |
| **Doctor Management** | Doctor profiles with specialization, qualifications, experience, availability, and fee |
| **Appointment Management** | Book, view, update, and cancel appointments; status lifecycle management |
| **Prescription Management** | Write digital prescriptions linked to appointments; view history per patient |
| **Medical Records** | Doctor-entered diagnoses, treatment plans, and lab results per patient visit |
| **Payment Processing** | Record payments by method (Cash/Card/UPI/Net Banking/Insurance), track status |
| **Admin Panel** | Full CRUD for all entities; dashboard statistics; user management |
| **AI Chat Assistant** | Context-aware chat with session management (OpenAI GPT integration) |
| **Frontend SPA** | Multi-page web application served via clean extensionless URLs |

### Out of Scope (for this version)
- SMS/Email notification delivery
- Physical hardware integration (e.g., patient kiosks)
- Insurance claim processing workflows
- Mobile native applications (iOS/Android)
- Video telemedicine consultations

---

## 1.3 Operating Environment — Hardware and Software

### Hardware Requirements

| Component | Minimum | Recommended |
|-----------|---------|-------------|
| **CPU** | Dual-core 2.0 GHz | Quad-core 3.0 GHz+ |
| **RAM** | 4 GB | 8 GB |
| **Storage** | 20 GB HDD | 50 GB SSD |
| **Network** | 10 Mbps | 100 Mbps |
| **Display** | 1280 × 720 | 1920 × 1080 |

### Server-Side Software Requirements

| Software | Version | Purpose |
|----------|---------|---------|
| **macOS / Linux / Windows Server** | Any recent | Operating system |
| **.NET SDK** | 8.0 | Backend runtime |
| **PostgreSQL** | 15+ | Relational database |
| **ASP.NET Core** | 8.0 | Web framework |
| **Entity Framework Core** | 8.x | ORM for database access |

### Client-Side Requirements

| Software | Version | Purpose |
|----------|---------|---------|
| **Web Browser** | Chrome 110+, Firefox 110+, Edge 110+, Safari 16+ | Accessing the frontend |
| **JavaScript** | ES2022+ | Required for SPA functionality |

### Third-Party Services

| Service | Purpose |
|---------|---------|
| **OpenAI API** | AI Chat Assistant (GPT-4) |
| **BCrypt.Net** | Password hashing (cost factor 11) |

### Port Configuration

| Service | Port |
|---------|------|
| ASP.NET Core Server | 5000 (HTTP) |
| PostgreSQL Database | 5432 |

---

# CHAPTER 2: PROPOSED SYSTEM

## 2.1 Proposed System

The **Medicare Intelligence Hospital Management System** is a full-stack web application built as a modern RESTful architecture. The system consists of:

### Backend — ASP.NET Core 8 REST API
- **Framework**: ASP.NET Core 8 with Minimal APIs and MVC Controllers
- **Database ORM**: Entity Framework Core 8 with Npgsql provider
- **Authentication**: JWT Bearer Tokens (RS256/HS256 symmetric signing)
- **Password Security**: BCrypt hashing with cost factor 11
- **API Documentation**: Swagger/OpenAPI 3.0 with JWT support at `/swagger`
- **Database**: PostgreSQL 15 with uuid-ossp extension
- **Architecture Pattern**: Controller → Service → Repository (via EF Core DbContext)

### Frontend — Vanilla HTML/CSS/JavaScript SPA
- **Pages**: `home.html` (Landing), `login.html` (Auth), `app.html` (Dashboard), `patient.html` (Patient Portal)
- **Clean URLs**: ASP.NET serves HTML pages without `.html` extensions (`/login`, `/dashboard`)
- **Modular JS**: Separate JS modules per feature (auth.js, dashboard.js, doctors.js, appointments.js, prescriptions.js, payments.js, admin.js, chat.js, etc.)
- **Token Storage**: JWT stored in `localStorage` with role-aware routing
- **Offline Mode**: Demo accounts work without a live backend via offline tokens

### Clean URL Routing Table
| URL | Serves File |
|-----|------------|
| `/` | `index.html` |
| `/home` | `index.html` |
| `/login` | `login.html` |
| `/register` | `login.html` |
| `/dashboard` | `app.html` |

---

## 2.2 Objectives of System

The Medicare Intelligence HMS is designed to achieve the following objectives:

1. **Digitize Hospital Operations**: Replace paper-based records with a secure, searchable digital database.
2. **Implement Role-Based Security**: Ensure Patients, Doctors, and Admins can only access data relevant to their role using JWT + ASP.NET Core Authorization policies.
3. **Streamline Appointment Booking**: Allow patients to book appointments with available doctors via a self-service portal.
4. **Enable Digital Prescriptions**: Allow doctors to issue and update prescriptions digitally, accessible to patients at any time.
5. **Centralize Medical Records**: Store diagnoses, treatments, and lab results in a structured, queryable format per patient.
6. **Automate Payment Tracking**: Record and track payment status for each appointment with full audit trail.
7. **Provide Dashboard Intelligence**: Give administrators real-time statistics on total patients, doctors, appointments, and revenue.
8. **Integrate AI Assistance**: Provide an AI chat assistant to help users with health questions and system navigation.
9. **Ensure System Reliability**: Implement global exception handling middleware, database migration on startup, and structured error responses.
10. **Deliver a Modern UX**: Provide a visually appealing, responsive, mobile-friendly interface with smooth animations.

---

## 2.3 User Requirements

### User Role 1: Patient

| # | Requirement |
|---|-------------|
| PR-1 | Register a new patient account with name, email, and password |
| PR-2 | Log in with email and password; receive a JWT token |
| PR-3 | View and update personal profile (date of birth, blood group, contact, medical history) |
| PR-4 | Browse available doctors filtered by specialization |
| PR-5 | Book an appointment with a chosen doctor for a specific date and time |
| PR-6 | View all personal appointments with status |
| PR-7 | View prescriptions issued by doctors |
| PR-8 | View personal medical records and diagnoses |
| PR-9 | Make a payment for an appointment |
| PR-10 | Use the AI Chat Assistant to ask health-related questions |

### User Role 2: Doctor

| # | Requirement |
|---|-------------|
| DR-1 | Log in with credentials assigned by the Admin |
| DR-2 | View list of appointments assigned to them |
| DR-3 | Update appointment status (Confirm / Complete) |
| DR-4 | Write and update digital prescriptions for completed appointments |
| DR-5 | Create and update medical records for patients |
| DR-6 | View patient profiles and history |
| DR-7 | View personal dashboard with scheduled appointments |

### User Role 3: Administrator

| # | Requirement |
|---|-------------|
| AR-1 | View system-wide dashboard statistics (patients, doctors, appointments, revenue) |
| AR-2 | Create, Read, Update, Delete (CRUD) all Patient records |
| AR-3 | Create, Read, Update, Delete (CRUD) all Doctor records |
| AR-4 | Create, Read, Update, Delete (CRUD) all Appointment records |
| AR-5 | Create, Read, Update, Delete (CRUD) all Prescription records |
| AR-6 | Manage and update payment statuses |
| AR-7 | Add new Doctor accounts to the system |
| AR-8 | View and manage all users in the system |
| AR-9 | Cancel any appointment |

---

# CHAPTER 3: ANALYSIS & DESIGN

## 3.1 Data Flow Diagram (DFD)

### DFD Level 0 — Context Diagram

The context diagram shows the entire system as a single process with all external entities.

![DFD Level 0 Context Diagram](/Users/mahendra/.gemini/antigravity/brain/3070258d-bb03-4a94-9806-fb2caed6de63/dfd_context_diagram_1774805658225.png)

**External Entities:**
- **Patient**: Registers, logs in, books appointments, views records, makes payments
- **Doctor**: Logs in, manages appointments, writes prescriptions, updates records
- **Admin**: Manages all entities, views analytics and reports
- **Payment Gateway**: Receives payment requests; returns payment status

---

### DFD Level 1

The Level 1 diagram decomposes the main system into five primary processes.

![DFD Level 1 Diagram](/Users/mahendra/.gemini/antigravity/brain/3070258d-bb03-4a94-9806-fb2caed6de63/dfd_level1_diagram_1774806239306.png)

**Processes:**
- **P1.0 Authenticate User**: Validates credentials against the Users data store; issues JWT
- **P2.0 Manage Appointments**: Reads Patient and Doctor data; writes Appointment records
- **P3.0 Manage Medical Records**: Doctor inputs diagnosis; writes MedicalRecords and Prescriptions
- **P4.0 Process Payments**: Reads appointment data; writes Payment records
- **P5.0 Generate Reports**: Admin reads all data stores for analytics

---

## 3.2 Functional Decomposition Diagram (FDD)

The FDD shows the hierarchical breakdown of all system functions.

![Functional Decomposition Diagram](/Users/mahendra/.gemini/antigravity/brain/3070258d-bb03-4a94-9806-fb2caed6de63/functional_decomposition_diagram_1774805678556.png)

**Top-Level Modules:**
1. **User Management** → Register User, Login/Auth, Role Management, Profile Management
2. **Appointment Management** → Book Appointment, View Appointments, Update Status, Cancel Appointment
3. **Medical Management** → Medical Records, Prescriptions, Doctor Profiles, Patient Records
4. **Payment Management** → Process Payment, Payment History, Refund Management, Invoice Generation
5. **Report & Analytics** → Dashboard Stats, Patient Reports, Financial Reports, AI Chat Assistant

---

## 3.3 UML Diagrams

### 3.3.1 Class Diagram

The class diagram shows the structural relationships between all domain model classes.

![UML Class Diagram](/Users/mahendra/.gemini/antigravity/brain/3070258d-bb03-4a94-9806-fb2caed6de63/uml_class_diagram_1774805698014.png)

**Key Classes and Relationships:**
- `User` (1) ——— (0..1) `Patient` : A user may optionally be linked to a patient profile
- `User` (1) ——— (0..1) `Doctor` : A user may optionally be linked to a doctor profile
- `Patient` (1) ——— (*) `Appointment` : A patient can have many appointments
- `Doctor` (1) ——— (*) `Appointment` : A doctor can have many appointments
- `Appointment` (1) ——— (0..1) `Prescription` : Each appointment may have one prescription
- `Appointment` (1) ——— (0..1) `Payment` : Each appointment may have one payment
- `Patient` (1) ——— (*) `MedicalRecord` : A patient can have many medical records
- `User` (1) ——— (*) `ChatMessage` : A user can have many chat messages

---

### 3.3.2 Object Diagram

The object diagram shows concrete instances from the seeded sample data.

![UML Object Diagram](/Users/mahendra/.gemini/antigravity/brain/3070258d-bb03-4a94-9806-fb2caed6de63/uml_object_diagram_1774805819726.png)

**Sample Instances:**
- `mahendra_patel:Patient` — patientId=1, bloodGroup=B+, medicalHistory=Hypertension
- `dr_rajesh:Doctor` — doctorId=1, specialization=Cardiology, consultantFee=₹1500
- `appt1:Appointment` — appointmentId=1, date=2024-06-10, status=Completed
- `rx1:Prescription` — medication=Amlodipine 5mg, frequency=Once daily
- `pay1:Payment` — amount=₹1500, method=Card, status=Completed

---

### 3.3.3 Use Case Diagram

The use case diagram shows the interactions between all three user roles and the system.

![UML Use Case Diagram](/Users/mahendra/.gemini/antigravity/brain/3070258d-bb03-4a94-9806-fb2caed6de63/uml_use_case_diagram_1774805744757.png)

**Actor Responsibilities:**

| Actor | Primary Use Cases |
|-------|------------------|
| Patient | Register/Login, Book Appointment, View Records, Make Payment, AI Chat |
| Doctor | Login, View Patients, Manage Appointments, Write Prescription, Update Records |
| Admin | Manage All Users, CRUD all entities, View Dashboard, Generate Reports |

---

### 3.3.4 Sequence Diagram

The sequence diagram illustrates the "Book Appointment" request flow across all system layers.

![UML Sequence Diagram](/Users/mahendra/.gemini/antigravity/brain/3070258d-bb03-4a94-9806-fb2caed6de63/uml_sequence_diagram_1774805802686.png)

**Flow Steps:**
1. Patient fills the appointment form in the browser
2. Frontend sends `POST /api/appointments` with JWT Bearer token
3. Backend validates the JWT signature and extracts user claims
4. Backend queries the database to verify patient and doctor exist
5. Database returns patient and doctor records
6. Backend inserts new appointment record into the database
7. Database returns the generated `appointmentId`
8. Backend returns `201 Created` with full appointment JSON
9. Frontend displays a success toast notification to the patient

---

### 3.3.5 Collaboration Diagram

The collaboration diagram shows object interactions during the Login process.

![UML Collaboration Diagram](/Users/mahendra/.gemini/antigravity/brain/3070258d-bb03-4a94-9806-fb2caed6de63/uml_collaboration_diagram_1774805870952.png)

**Collaborating Objects:**
- **Patient Browser → AuthController**: `1: POST /api/auth/login {email, password}`
- **AuthController → AuthService**: `2: LoginAsync(req)`
- **AuthService → AppDbContext**: `3: FindUser by email`
- **AppDbContext → AuthService**: `4: User object returned`
- **AuthService → JWT Generator**: `5: GenerateToken(claims)`
- **JWT Generator → AuthService**: `6: JWT string`
- **AuthService → AuthController**: `7: LoginResponse`
- **AuthController → Patient Browser**: `8: 200 OK {token, name, role}`

---

### 3.3.6 State Diagram

The state diagram shows the lifecycle states of an Appointment and a Payment.

![UML State Diagram](/Users/mahendra/.gemini/antigravity/brain/3070258d-bb03-4a94-9806-fb2caed6de63/uml_state_diagram_1774805889657.png)

**Appointment States:**
- `● → Pending` : Appointment is created by patient or admin
- `Pending → Confirmed` : Doctor confirms the appointment
- `Confirmed → Completed` : Visit is completed
- `Pending/Confirmed → Cancelled` : Cancelled by patient or admin
- `Completed → ⊙` : Terminal state

**Payment States:**
- `● → Pending` : Payment record created at time of appointment
- `Pending → Completed` : Payment successfully processed
- `Pending → Failed` : Payment declined
- `Completed → Refunded` : Refund approved by admin

---

### 3.3.7 Activity Diagram

The activity diagram shows the complete appointment booking workflow with swim lanes.

![UML Activity Diagram](/Users/mahendra/.gemini/antigravity/brain/3070258d-bb03-4a94-9806-fb2caed6de63/uml_activity_diagram_1774805906876.png)

**Activity Steps (Patient → System → Doctor):**
1. Patient logs in → System authenticates
2. Patient searches available doctors
3. Patient selects doctor and fills appointment form
4. Patient submits appointment request
5. System validates data → If invalid: show error and return to form
6. System creates appointment record in database
7. System sends confirmation notification to patient
8. Doctor reviews the appointment
9. Doctor confirms or cancels → System updates status
10. System notifies patient of status change
11. Patient attends appointment → End

---

### 3.3.8 Component Diagram

The component diagram shows the layered software architecture of the system.

![UML Component Diagram](/Users/mahendra/.gemini/antigravity/brain/3070258d-bb03-4a94-9806-fb2caed6de63/uml_component_diagram_1774806175841.png)

**Architecture Layers:**

| Layer | Components |
|-------|-----------|
| **Presentation Layer** | home.html, login.html, app.html Dashboard, patient.html |
| **API Layer** | AuthController, PatientsController, DoctorsController, AppointmentsController, PrescriptionsController, PaymentsController, ChatController |
| **Services Layer** | AuthService, PatientService, DoctorService, AppointmentService, PrescriptionService, PaymentService, ChatService |
| **Data Layer** | AppDbContext (EF Core), PostgreSQL Database |
| **External** | OpenAI API |

---

### 3.3.9 Deployment Diagram

The deployment diagram shows the physical deployment topology of the system.

![UML Deployment Diagram](/Users/mahendra/.gemini/antigravity/brain/3070258d-bb03-4a94-9806-fb2caed6de63/uml_deployment_diagram_1774805983399.png)

**Deployment Nodes:**
- **Developer/Server Machine**: Hosts ASP.NET Core 8 server (port 5000) and serves frontend static files
- **PostgreSQL Server**: Separate database server on port 5432 (`medicare` database)
- **Client Browser**: User's device — accesses the web application via HTTP on port 5000
- **OpenAI Cloud**: External API service called by ChatService for AI responses

**Communication Paths:**
- Client Browser `HTTP/HTTPS :5000` → ASP.NET Core Server
- ASP.NET Core Server `TCP :5432` → PostgreSQL Server
- ASP.NET Core Server `HTTPS` → OpenAI Cloud API

---

## 3.4 Entity Relationship Diagram (ERD)

The ERD shows all database entities, their attributes, data types, and relationships using crow's foot notation.

![Entity Relationship Diagram](/Users/mahendra/.gemini/antigravity/brain/3070258d-bb03-4a94-9806-fb2caed6de63/erd_diagram_1774806003478.png)

**Entities and Cardinality:**

| Relationship | Type |
|-------------|------|
| Users → Patients | 1 : 0..1 (optional) |
| Users → Doctors | 1 : 0..1 (optional) |
| Patients → Appointments | 1 : Many |
| Doctors → Appointments | 1 : Many |
| Appointments → Prescriptions | 1 : 0..1 (unique FK) |
| Appointments → Payments | 1 : 0..1 (unique FK) |
| Patients → MedicalRecords | 1 : Many |
| Doctors → MedicalRecords | 1 : Many |

---

## 3.5 Data Dictionary

### Table: Users

| Column | Type | Constraints | Description |
|--------|------|------------|-------------|
| UserId | SERIAL | PK | Auto-incrementing user ID |
| Name | VARCHAR(100) | NOT NULL | Full name of the user |
| Email | VARCHAR(150) | NOT NULL, UNIQUE | Login email address |
| PasswordHash | TEXT | NOT NULL | BCrypt hashed password |
| Role | VARCHAR(20) | NOT NULL, DEFAULT 'Patient' | 'Admin' \| 'Doctor' \| 'Patient' |
| CreatedAt | TIMESTAMPTZ | NOT NULL, DEFAULT NOW() | Account creation timestamp |

### Table: Patients

| Column | Type | Constraints | Description |
|--------|------|------------|-------------|
| PatientId | SERIAL | PK | Auto-incrementing patient ID |
| Name | VARCHAR(100) | NOT NULL | Patient full name |
| DateOfBirth | DATE | NULL | Patient date of birth |
| BloodGroup | VARCHAR(5) | NOT NULL, DEFAULT '' | Blood group (A+, B+, O+, AB+, etc.) |
| ContactNo | VARCHAR(20) | NULL | Mobile/phone number |
| MedicalHistory | TEXT | NULL | Pre-existing conditions/history |
| UserId | INT | FK → Users, NULL | Linked user account (optional) |

### Table: Doctors

| Column | Type | Constraints | Description |
|--------|------|------------|-------------|
| DoctorId | SERIAL | PK | Auto-incrementing doctor ID |
| Name | VARCHAR(100) | NOT NULL | Doctor full name |
| Specialization | VARCHAR(100) | NOT NULL | Medical specialty |
| Qualification | VARCHAR(100) | NOT NULL | Degree/qualifications |
| ExperienceYears | INT | NOT NULL, DEFAULT 0 | Years of experience |
| IsAvailable | BOOLEAN | NOT NULL, DEFAULT TRUE | Current availability status |
| ConsultantFee | DECIMAL(10,2) | NOT NULL, DEFAULT 0 | Consultation fee in INR |
| Bio | TEXT | NULL | Short professional biography |
| UserId | INT | FK → Users, NULL | Linked user account (optional) |

### Table: Appointments

| Column | Type | Constraints | Description |
|--------|------|------------|-------------|
| AppointmentId | SERIAL | PK | Auto-incrementing appointment ID |
| PatientId | INT | FK → Patients, NOT NULL | The patient for this appointment |
| DoctorId | INT | FK → Doctors, NOT NULL | The doctor for this appointment |
| AppointmentDate | DATE | NOT NULL | Scheduled visit date |
| AppointmentTime | INTERVAL | NOT NULL | Scheduled visit time (e.g., 10:00:00) |
| Status | VARCHAR(30) | NOT NULL, DEFAULT 'Pending' | 'Pending' \| 'Confirmed' \| 'Completed' \| 'Cancelled' |
| Symptoms | TEXT | NULL | Patient-reported symptoms |
| Notes | TEXT | NULL | Doctor notes |
| CreatedAt | TIMESTAMPTZ | NOT NULL, DEFAULT NOW() | Record creation timestamp |

### Table: Prescriptions

| Column | Type | Constraints | Description |
|--------|------|------------|-------------|
| PrescriptionId | SERIAL | PK | Auto-incrementing prescription ID |
| AppointmentId | INT | FK → Appointments, UNIQUE | One prescription per appointment |
| Medication | VARCHAR(200) | NOT NULL | Medicine name and strength |
| Dosage | VARCHAR(100) | NOT NULL | Dosage instructions |
| Frequency | VARCHAR(100) | NOT NULL | How often (e.g., "Once daily") |
| Duration | VARCHAR(50) | NOT NULL | How long (e.g., "30 days") |
| Instructions | TEXT | NULL | Additional instructions |
| CreatedAt | TIMESTAMPTZ | NOT NULL, DEFAULT NOW() | Prescription date |

### Table: MedicalRecords

| Column | Type | Constraints | Description |
|--------|------|------------|-------------|
| RecordId | SERIAL | PK | Auto-incrementing record ID |
| PatientId | INT | FK → Patients, NOT NULL | Owning patient |
| DoctorId | INT | FK → Doctors, NOT NULL | Treating doctor |
| AppointmentId | INT | FK → Appointments, NULL | Associated appointment |
| RecordDate | TIMESTAMPTZ | NOT NULL, DEFAULT NOW() | Date of record |
| Diagnosis | TEXT | NULL | Medical diagnosis |
| Treatment | TEXT | NULL | Prescribed treatment plan |
| LabResults | TEXT | NULL | Laboratory test results |

### Table: Payments

| Column | Type | Constraints | Description |
|--------|------|------------|-------------|
| PaymentId | SERIAL | PK | Auto-incrementing payment ID |
| AppointmentId | INT | FK → Appointments, UNIQUE | One payment per appointment |
| Amount | DECIMAL(10,2) | NOT NULL | Payment amount in INR |
| Method | VARCHAR(50) | NOT NULL | 'Cash' \| 'Card' \| 'UPI' \| 'Net Banking' \| 'Insurance' |
| Status | VARCHAR(30) | NOT NULL, DEFAULT 'Pending' | 'Pending' \| 'Completed' \| 'Failed' \| 'Refunded' |
| TransactionId | VARCHAR(100) | NULL | External transaction reference |
| PaymentDate | TIMESTAMPTZ | NULL | Date payment was processed |

---

## 3.6 Table Design

### Database Indexes

```sql
CREATE INDEX idx_appts_patient  ON "Appointments"("PatientId");
CREATE INDEX idx_appts_doctor   ON "Appointments"("DoctorId");
CREATE INDEX idx_appts_status   ON "Appointments"("Status");
CREATE INDEX idx_records_patient ON "MedicalRecords"("PatientId");
CREATE INDEX idx_payments_appt  ON "Payments"("AppointmentId");
```

### API Endpoints Summary

| Method | Endpoint | Role | Description |
|--------|----------|------|-------------|
| POST | `/api/auth/register` | Public | Register new user |
| POST | `/api/auth/login` | Public | Login and get JWT |
| GET | `/api/dashboard` | All Auth | Get system statistics |
| GET | `/api/patients` | Admin, Doctor | List all patients |
| GET | `/api/patients/me` | Patient | Own profile |
| POST | `/api/patients` | Admin | Create patient |
| PUT | `/api/patients/{id}` | Auth | Update patient |
| DELETE | `/api/patients/{id}` | Admin | Delete patient |
| GET | `/api/doctors` | Public | List all doctors |
| POST | `/api/doctors` | Admin | Create doctor |
| PUT | `/api/doctors/{id}` | Doctor, Admin | Update doctor |
| DELETE | `/api/doctors/{id}` | Admin | Delete doctor |
| GET | `/api/appointments` | Auth | List appointments |
| POST | `/api/appointments` | Auth | Book appointment |
| PUT | `/api/appointments/{id}` | Doctor, Admin | Update appointment |
| DELETE | `/api/appointments/{id}` | Admin | Cancel appointment |
| GET | `/api/prescriptions/patient/{id}` | Auth | Patient prescriptions |
| POST | `/api/prescriptions` | Doctor, Admin | Create prescription |
| GET | `/api/medicalrecords/patient/{id}` | Auth | Patient records |
| POST | `/api/medicalrecords` | Doctor, Admin | Create record |
| GET | `/api/payments` | Admin | All payments |
| POST | `/api/payments` | Auth | Process payment |
| PATCH | `/api/payments/{id}/status` | Admin | Update payment status |
| POST | `/api/chat` | Auth | Send AI chat message |

---

# CHAPTER 4: USER MANUAL

## 4.1 Operations Manual / Menu Explanation

### Starting the Application

**Step 1: Start the Backend Server**
```bash
cd /Users/mahendra/Downloads/medicare/backend
dotnet run
```
The server starts on `http://localhost:5000`.

**Step 2: Access the Application**
Open a browser and navigate to: `http://localhost:5000`

**Step 3: Database Setup** (first time only)
```bash
cd /Users/mahendra/Downloads/medicare
psql -U postgres -d medicare -f schema.sql
```

---

### Demo Credentials

| Role | Email | Password |
|------|-------|----------|
| **Admin** | `admin@hospital.com` | `Admin@123` |
| **Doctor** | `rajesh@hospital.com` | `Doctor@123` |
| **Patient** | `mahendra@email.com` | `Patient@123` |

---

### Navigation Menus by Role

#### Patient Navigation
| Menu Item | Page | Description |
|-----------|------|-------------|
| Dashboard | `/dashboard` | Overview with appointment count, prescription count |
| My Appointments | Dashboard → Appointments tab | View all personal appointments |
| Book Appointment | Dashboard → Book tab | Search doctors and book |
| My Prescriptions | Dashboard → Prescriptions tab | View medicines prescribed |
| Doctors | Dashboard → Doctors tab | Browse all doctors by specialization |
| AI Chat | Dashboard → Chat tab | Ask health questions |
| Profile | Dashboard → Profile tab | View and edit personal information |
| Logout | Top-right button | Clears JWT and redirects to login |

#### Doctor Navigation
| Menu Item | Description |
|-----------|-------------|
| Dashboard | Shows personal appointment statistics |
| Appointments | View and manage assigned appointments |
| Patients | View patient list and profiles |
| Prescriptions | Write and manage prescriptions |
| Medical Records | Enter and update patient records |

#### Admin Navigation
| Menu Item | Description |
|-----------|-------------|
| Dashboard | System-wide statistics (patients, doctors, appointments, revenue) |
| Patient Management | Full CRUD for patient records |
| Doctor Management | Full CRUD for doctor profiles |
| Appointment Management | View and manage all appointments |
| Prescription Management | View and manage all prescriptions |
| Payment Management | View payments, update status |

---

## 4.2 Menu Screens

### Screen 1: Home / Landing Page (`/`)
- **Header**: Medicare Intelligence brand logo and navigation
- **Hero Section**: "Intelligent Healthcare Management" with quick-access login buttons
- **Features Section**: Cards highlighting key system capabilities
- **Demo Credentials Panel**: Pre-filled login buttons for Patient, Doctor, Admin roles
- **Footer**: Contact information and links

### Screen 2: Login / Register Page (`/login`)
- **Login Tab**: Email + Password fields with Remember Me checkbox, Show/Hide password
- **Register Tab**: Full name, Email, Password (with strength meter), Confirm Password, Patient health fields (DOB, Blood Group, Contact, Medical History)
- **Demo Role Buttons**: One-click fill + auto-submit for each demo role
- **Field Validation**: Inline error messages with shake animation for invalid inputs

### Screen 3: Dashboard (`/dashboard`)
**Sidebar Navigation** (role-aware):
- The entire sidebar adapts based on JWT role claim

**Main Content Tabs**:
1. **Overview**: Welcome card, KPI cards (appointments today, total patients, etc.)
2. **Appointments**: Filterable appointment list, Book Appointment form
3. **Doctors**: Doctor cards with specialization, fee, availability badge
4. **Prescriptions**: Prescription cards per appointment
5. **Medical Records**: Medical record entries with diagnosis and treatment
6. **Payments**: Payment history with status badges
7. **Admin Panel** (Admin only): CRUD forms for all entities
8. **AI Chat**: Real-time chat interface with session management

### Screen 4: Patient Portal (`/patient`)
- Dedicated patient-centric view
- Profile card with avatar, blood group badge, medical history
- Tabbed sections: Appointments, Prescriptions, Medical Records, Payments
- Timeline view for prescription history

---

## 4.3 Project Code

### Backend Key Files

#### `Program.cs`
Entry point. Configures:
- PostgreSQL connection via EF Core
- JWT Bearer authentication middleware
- Dependency injection for all services
- CORS policy (allow any origin)
- Swagger UI at `/swagger`
- Static file serving for frontend HTML/JS/CSS
- Clean URL routing (no `.html` extensions)
- Auto-migration on startup

#### `Models/Models.cs`
Domain entity classes:
- `User`, `Patient`, `Doctor`, `Appointment`, `Prescription`, `MedicalRecord`, `Payment`, `ChatMessage`
- All use EF Core Data Annotations (`[Key]`, `[Required]`, `[ForeignKey]`, `[MaxLength]`)

#### `Controllers/Controllers.cs`
RESTful controllers:
```csharp
[ApiController, Route("api/[controller]"), Authorize]
public class AppointmentsController(AppointmentService svc) : ControllerBase { ... }
```
Controllers delegate all business logic to their corresponding Service class.

#### `Services/Services.cs`
Business logic layer:
- `AuthService` — Register, Login, JWT generation with BCrypt verification
- `PatientService` — CRUD for patients
- `DoctorService` — CRUD for doctors
- `AppointmentService` — Appointment CRUD with status updates
- `PrescriptionService` — Prescription CRUD
- `MedicalRecordService` — Medical record CRUD
- `PaymentService` — Payment creation and status updates
- `ChatService` — OpenAI API integration for AI chat

### Frontend Key Files

#### `js/api.js`
Central API client module:
```javascript
export const api = {
  login: (creds) => post('/api/auth/login', creds),
  patients: { getAll: () => get('/api/patients'), ... },
  doctors: { getAll: (spec) => get(`/api/doctors?specialization=${spec}`), ... },
  // ... all API calls
};
export const auth = {
  setToken, getToken, getUser, isLoggedIn, logout, hasRole
};
```

#### `js/auth.js`
Login and registration logic:
- Form tab switching
- Field-level validation with shake animation
- Password strength meter
- Demo account auto-fill and submit
- Offline fallback for demo users

#### `js/dashboard.js`
Main dashboard controller:
- Role-aware tab rendering (Admin sees Admin Panel; Patient sees their own data)
- KPI card loading from `/api/dashboard`
- Doctor card grid rendering
- Appointment list rendering with status badges

#### `js/admin.js`
Admin CRUD panel:
- Dynamic forms for Create/Edit operations
- Delete confirmation modals
- Full CRUD for Patients, Doctors, Appointments, Prescriptions, Payments

#### `js/chat.js`
AI Chat assistant:
- WebSocket-like polling architecture
- Session management (UUID per chat session)
- Markdown rendering for AI responses
- Typing indicators and message timestamps

---

# CHAPTER 5: LIMITATIONS AND ENHANCEMENT

## 5.1 Drawbacks and Limitations

### Technical Limitations
1. **No Real-Time Notifications**: The system does not push real-time alerts when appointment status changes. Users must refresh to see updates.
2. **Single-Server Architecture**: The current setup runs the ASP.NET Core server and static files on a single process with no load balancing.
3. **No File Attachments**: Medical records and prescriptions cannot include attached files (e.g., scan images, PDF reports).
4. **No SMS/Email Delivery**: Appointment confirmations are shown only in-app; no external notification is sent.
5. **OpenAI API Dependency**: The AI Chat feature requires a valid OpenAI API key and active internet connectivity.
6. **CORS Policy**: The current CORS configuration allows any origin, which is suitable only for development.
7. **No Audit Log**: Changes to records (updates, deletes) do not produce a tamper-evident audit trail.
8. **Session Expiry**: JWT tokens expire but there is no automatic renewal (refresh token) mechanism.

### Functional Limitations
1. **No Multi-Doctor Appointment**: One appointment is limited to one doctor.
2. **No Recurring Appointments**: There is no mechanism to schedule recurring or follow-up appointments automatically.
3. **No Telemedicine**: Video or phone consultations are not supported.
4. **Registration is Patient-Only**: Doctors can only be added by an Admin; self-registration for doctors is not available.
5. **No Insurance Claim Processing**: Payment can be marked as "Insurance" but no claim workflow is implemented.
6. **No Bed/Ward Management**: Inpatient bed allocation and ward management are out of scope.
7. **No Laboratory Module**: Lab test ordering and result retrieval is text-only; no integration with lab equipment.

---

## 5.2 Proposed Enhancements

### Short-Term Enhancements (Next Version)
1. **Email Notifications**: Integrate SendGrid or SMTP to send confirmation emails for registration and appointment status changes.
2. **Refresh Tokens**: Implement JWT refresh token rotation to maintain sessions without repeated logins.
3. **File Upload for Records**: Allow doctors to attach PDF or image files to medical records.
4. **Push Notifications**: Implement WebSockets or Server-Sent Events for real-time status updates.
5. **Audit Log Table**: Add a `AuditLogs` table to record all create/update/delete operations with user and timestamp.
6. **Two-Factor Authentication (2FA)**: Add TOTP/OTP verification for Admin logins.

### Medium-Term Enhancements
1. **Mobile Application**: Develop native iOS and Android apps using React Native or Flutter, consuming the existing REST API.
2. **Telemedicine Integration**: Add video consultation using WebRTC or Twilio for remote appointments.
3. **Laboratory Module**: Full LIS (Laboratory Information System) integration for ordering tests and capturing results.
4. **Pharmacy Module**: Drug inventory management linked to prescription dispensing.
5. **Insurance Claim Workflow**: Automated claim generation and status tracking.
6. **Multi-Language Support**: Internationalization (i18n) for Hindi, Gujarati, and other regional languages.
7. **Advanced Analytics**: Charts and graphs for patient trends, doctor performance, and revenue forecasting.

### Long-Term Enhancements
1. **AI Diagnosis Assistant**: Train a custom medical AI model on patient symptom data for preliminary diagnosis suggestions.
2. **IoT Device Integration**: Connect patient monitoring devices (blood pressure, glucose monitors) to automatically update records.
3. **Blockchain Medical Records**: Use blockchain for immutable, patient-owned health records.
4. **ABDM / Aadhaar Integration**: Connect with India's Ayushman Bharat Digital Mission for unified patient health IDs.
5. **Cloud Deployment**: Migrate to AWS/Azure with auto-scaling, managed PostgreSQL (RDS/Azure DB), and CDN for static assets.
6. **Machine Learning**: Predictive models for appointment no-shows, disease risk scoring, and resource planning.

---

## 5.3 Conclusions

The **Medicare Intelligence Hospital Management System** successfully demonstrates that a full-featured, production-ready hospital management platform can be built using modern, open-source technologies at minimal cost. The system:

- **Achieves all stated objectives**: role-based access, digital appointments, prescriptions, medical records, payments, and analytics are all functional.
- **Demonstrates clean architecture**: Controller → Service → Repository pattern ensures separation of concerns and testability.
- **Delivers a modern UX**: The frontend provides an intuitive, visually appealing experience comparable to commercial HMS products.
- **Is extensible**: The modular service layer and RESTful API design make it straightforward to add new features or integrate with third-party systems.
- **Solves real-world problems**: By digitizing appointment booking, prescription management, and billing, the system eliminates the core pain points of paper-based hospital workflows.

The project serves as both a functional hospital management system and a demonstration of best practices in full-stack web development with ASP.NET Core, Entity Framework Core, PostgreSQL, and vanilla JavaScript.

---

## 5.4 Bibliography

### Frameworks and Libraries
1. Microsoft. (2024). *ASP.NET Core 8.0 Documentation*. https://learn.microsoft.com/en-us/aspnet/core/
2. Microsoft. (2024). *Entity Framework Core Documentation*. https://learn.microsoft.com/en-us/ef/core/
3. Npgsql. (2024). *Npgsql Entity Framework Core Provider for PostgreSQL*. https://www.npgsql.org/efcore/
4. OpenAI. (2024). *OpenAI API Reference*. https://platform.openai.com/docs/
5. BCrypt.Net. (2024). *BCrypt.Net-Next — Password Hashing for .NET*. https://github.com/BcryptNet/bcrypt.net

### Database
6. PostgreSQL Global Development Group. (2024). *PostgreSQL 15 Documentation*. https://www.postgresql.org/docs/15/
7. Ramakrishnan, R., & Gehrke, J. (2003). *Database Management Systems* (3rd ed.). McGraw-Hill.

### Security
8. Jones, M., Bradley, J., & Sakimura, N. (2015). *JSON Web Token (JWT) — RFC 7519*. https://tools.ietf.org/html/rfc7519
9. Provos, N., & Mazières, D. (1999). *A Future-Adaptable Password Scheme*. USENIX.

### Software Engineering
10. Fowler, M. (2018). *Refactoring: Improving the Design of Existing Code* (2nd ed.). Addison-Wesley.
11. Martin, R. C. (2008). *Clean Code: A Handbook of Agile Software Craftsmanship*. Prentice Hall.
12. Gamma, E., Helm, R., Johnson, R., & Vlissides, J. (1994). *Design Patterns: Elements of Reusable Object-Oriented Software*. Addison-Wesley.

### UML and Modeling
13. Object Management Group. (2017). *Unified Modeling Language 2.5.1 Specification*. https://www.omg.org/spec/UML/2.5.1/
14. Rumbaugh, J., Jacobson, I., & Booch, G. (2004). *The Unified Modeling Language Reference Manual* (2nd ed.). Addison-Wesley.

### Web Development
15. Mozilla Developer Network. (2024). *MDN Web Docs — HTML, CSS, and JavaScript Reference*. https://developer.mozilla.org/
16. WHATWG. (2024). *HTML Living Standard*. https://html.spec.whatwg.org/

---

*End of Document*  
*Medicare Intelligence Hospital Management System — Version 1.0*  
*© 2026 Mahendra Patel. All Rights Reserved.*
