-- =============================================================
--  Medicare Intelligence — PostgreSQL Schema
--  Generated from EF Core models (MedicareIntelligence)
--
--  Usage:
--    psql -U YOUR_DB_USER -d medicare -f schema.sql
--
--  Prerequisites:
--    CREATE DATABASE medicare;
-- =============================================================

-- Drop tables in reverse-dependency order (safe re-run)
DROP TABLE IF EXISTS "ChatMessages"   CASCADE;
DROP TABLE IF EXISTS "Payments"       CASCADE;
DROP TABLE IF EXISTS "MedicalRecords" CASCADE;
DROP TABLE IF EXISTS "Prescriptions"  CASCADE;
DROP TABLE IF EXISTS "Appointments"   CASCADE;
DROP TABLE IF EXISTS "Patients"       CASCADE;
DROP TABLE IF EXISTS "Doctors"        CASCADE;
DROP TABLE IF EXISTS "Users"          CASCADE;

-- =============================================================
--  1. Users  (authentication table)
-- =============================================================
CREATE TABLE "Users" (
    "UserId"       SERIAL          PRIMARY KEY,
    "Name"         VARCHAR(100)    NOT NULL,
    "Email"        VARCHAR(150)    NOT NULL,
    "PasswordHash" TEXT            NOT NULL,
    "Role"         VARCHAR(20)     NOT NULL DEFAULT 'Patient',  -- Admin | Doctor | Patient
    "CreatedAt"    TIMESTAMPTZ     NOT NULL DEFAULT NOW(),

    CONSTRAINT uq_users_email UNIQUE ("Email")
);

-- =============================================================
--  2. Doctors
-- =============================================================
CREATE TABLE "Doctors" (
    "DoctorId"        SERIAL          PRIMARY KEY,
    "Name"            VARCHAR(100)    NOT NULL,
    "Specialization"  VARCHAR(100)    NOT NULL DEFAULT '',
    "Qualification"   VARCHAR(100)    NOT NULL DEFAULT '',
    "ExperienceYears" INT             NOT NULL DEFAULT 0,
    "IsAvailable"     BOOLEAN         NOT NULL DEFAULT TRUE,
    "ConsultantFee"   NUMERIC(10, 2)  NOT NULL DEFAULT 0,
    "Bio"             TEXT,
    "UserId"          INT             REFERENCES "Users"("UserId") ON DELETE SET NULL
);

CREATE INDEX ix_doctors_userid ON "Doctors"("UserId");

-- =============================================================
--  3. Patients
-- =============================================================
CREATE TABLE "Patients" (
    "PatientId"      SERIAL        PRIMARY KEY,
    "Name"           VARCHAR(100)  NOT NULL,
    "DateOfBirth"    TIMESTAMPTZ,
    "BloodGroup"     VARCHAR(5)    NOT NULL DEFAULT '',
    "ContactNo"      VARCHAR(20),
    "MedicalHistory" TEXT,
    "UserId"         INT           REFERENCES "Users"("UserId") ON DELETE SET NULL
);

CREATE UNIQUE INDEX ix_patients_userid ON "Patients"("UserId")
    WHERE "UserId" IS NOT NULL;

-- =============================================================
--  4. Appointments
-- =============================================================
CREATE TABLE "Appointments" (
    "AppointmentId"   SERIAL        PRIMARY KEY,
    "PatientId"       INT           NOT NULL REFERENCES "Patients"("PatientId") ON DELETE RESTRICT,
    "DoctorId"        INT           NOT NULL REFERENCES "Doctors"("DoctorId")  ON DELETE RESTRICT,
    "AppointmentDate" TIMESTAMPTZ   NOT NULL,
    "AppointmentTime" INTERVAL      NOT NULL,
    "Status"          VARCHAR(30)   NOT NULL DEFAULT 'Pending',  -- Pending | Confirmed | Completed | Cancelled
    "Symptoms"        TEXT,
    "Notes"           TEXT,
    "CreatedAt"       TIMESTAMPTZ   NOT NULL DEFAULT NOW()
);

CREATE INDEX ix_appointments_patientid ON "Appointments"("PatientId");
CREATE INDEX ix_appointments_doctorid  ON "Appointments"("DoctorId");

-- =============================================================
--  5. Prescriptions  (one-to-one with Appointment)
-- =============================================================
CREATE TABLE "Prescriptions" (
    "PrescriptionId" SERIAL         PRIMARY KEY,
    "AppointmentId"  INT            NOT NULL UNIQUE
                                    REFERENCES "Appointments"("AppointmentId") ON DELETE CASCADE,
    "Medication"     VARCHAR(200)   NOT NULL,
    "Dosage"         VARCHAR(100)   NOT NULL DEFAULT '',
    "Frequency"      VARCHAR(100)   NOT NULL DEFAULT '',
    "Duration"       VARCHAR(50)    NOT NULL DEFAULT '',
    "Instructions"   TEXT,
    "CreatedAt"      TIMESTAMPTZ    NOT NULL DEFAULT NOW()
);

-- =============================================================
--  6. MedicalRecords
-- =============================================================
CREATE TABLE "MedicalRecords" (
    "RecordId"      SERIAL       PRIMARY KEY,
    "PatientId"     INT          NOT NULL REFERENCES "Patients"("PatientId")  ON DELETE CASCADE,
    "DoctorId"      INT          NOT NULL REFERENCES "Doctors"("DoctorId")   ON DELETE RESTRICT,
    "AppointmentId" INT          UNIQUE REFERENCES "Appointments"("AppointmentId") ON DELETE SET NULL,
    "RecordDate"    TIMESTAMPTZ  NOT NULL DEFAULT NOW(),
    "Diagnosis"     TEXT,
    "Treatment"     TEXT,
    "LabResults"    TEXT
);

CREATE INDEX ix_medrecords_patientid ON "MedicalRecords"("PatientId");
CREATE INDEX ix_medrecords_doctorid  ON "MedicalRecords"("DoctorId");

-- =============================================================
--  7. Payments  (one-to-one with Appointment, many-to-one Patient)
-- =============================================================
CREATE TABLE "Payments" (
    "PaymentId"     SERIAL         PRIMARY KEY,
    "AppointmentId" INT            NOT NULL UNIQUE
                                   REFERENCES "Appointments"("AppointmentId") ON DELETE CASCADE,
    "PatientId"     INT            NOT NULL REFERENCES "Patients"("PatientId") ON DELETE RESTRICT,
    "Amount"        NUMERIC(10, 2) NOT NULL,
    "Method"        VARCHAR(50)    NOT NULL DEFAULT '',  -- Cash | Card | UPI | Net Banking | Insurance
    "Status"        VARCHAR(30)    NOT NULL DEFAULT 'Pending',  -- Pending | Completed | Failed | Refunded
    "TransactionId" VARCHAR(100),
    "PaymentDate"   TIMESTAMPTZ
);

CREATE INDEX ix_payments_patientid on "Payments"("PatientId");

-- =============================================================
--  8. ChatMessages
-- =============================================================
CREATE TABLE "ChatMessages" (
    "MessageId" SERIAL        PRIMARY KEY,
    "UserId"    INT           NOT NULL REFERENCES "Users"("UserId") ON DELETE CASCADE,
    "Role"      VARCHAR(20)   NOT NULL DEFAULT 'user',  -- user | assistant
    "Message"   TEXT          NOT NULL,
    "SessionId" VARCHAR(32)   NOT NULL DEFAULT '',
    "Timestamp" TIMESTAMPTZ   NOT NULL DEFAULT NOW()
);

CREATE INDEX ix_chatmessages_userid    ON "ChatMessages"("UserId");
CREATE INDEX ix_chatmessages_sessionid ON "ChatMessages"("SessionId");

-- =============================================================
--  SEED DATA
--  Passwords are BCrypt hashes of the values shown in comments.
--  To generate fresh hashes: https://bcrypt-generator.com
--  Or in .NET:  BCrypt.Net.BCrypt.HashPassword("YourPassword")
-- =============================================================

-- ── Users ─────────────────────────────────────────────────────
-- NOTE: Replace these BCrypt hashes with freshly generated ones
--       if the cost factor of your application differs.
INSERT INTO "Users" ("UserId", "Name", "Email", "PasswordHash", "Role", "CreatedAt") VALUES
-- Password: Admin@123
(1,  'Admin User',       'admin@hospital.com',   '$2a$11$PLACEHOLDER_ADMIN_HASH_HERE',   'Admin',   '2024-01-01 00:00:00+00'),
-- Password: Doctor@123
(2,  'Dr. Rajesh Kumar', 'rajesh@hospital.com',  '$2a$11$PLACEHOLDER_DOCTOR_HASH_HERE',  'Doctor',  '2024-01-01 00:00:00+00'),
(3,  'Dr. Priya Sharma', 'priya@hospital.com',   '$2a$11$PLACEHOLDER_DOCTOR_HASH_HERE',  'Doctor',  '2024-01-01 00:00:00+00'),
(4,  'Dr. Anil Mehta',   'anil@hospital.com',    '$2a$11$PLACEHOLDER_DOCTOR_HASH_HERE',  'Doctor',  '2024-01-01 00:00:00+00'),
-- Password: Patient@123
(5,  'Patient One',      'patient1@email.com',   '$2a$11$PLACEHOLDER_PATIENT_HASH_HERE', 'Patient', '2024-01-01 00:00:00+00'),
(6,  'Patient Two',      'patient2@email.com',   '$2a$11$PLACEHOLDER_PATIENT_HASH_HERE', 'Patient', '2024-01-01 00:00:00+00'),
(7,  'Patient Three',    'patient3@email.com',   '$2a$11$PLACEHOLDER_PATIENT_HASH_HERE', 'Patient', '2024-01-01 00:00:00+00'),
-- Demo accounts
(8,  'Demo Patient',     'demo@healthapp.com',   '$2a$11$PLACEHOLDER_DEMO_HASH_HERE',    'Patient', '2024-01-01 00:00:00+00'),
(9,  'Demo Doctor',      'doctor@healthapp.com', '$2a$11$PLACEHOLDER_DEMO_HASH_HERE',    'Doctor',  '2024-01-01 00:00:00+00'),
(10, 'Demo Admin',       'admin@healthapp.com',  '$2a$11$PLACEHOLDER_DEMO_HASH_HERE',    'Admin',   '2024-01-01 00:00:00+00');

-- Reset sequence to avoid PK conflicts on new inserts
SELECT setval('"Users_UserId_seq"', 10);

-- ── Doctors ───────────────────────────────────────────────────
INSERT INTO "Doctors" ("DoctorId", "Name", "Specialization", "Qualification", "ExperienceYears", "IsAvailable", "ConsultantFee", "Bio", "UserId") VALUES
(1, 'Dr. Rajesh Kumar', 'Cardiology',       'MD Cardiology',  15, TRUE, 1500, 'Expert in cardiac interventions.',               2),
(2, 'Dr. Priya Sharma', 'Neurology',        'MD Neurology',   10, TRUE, 1200, 'Specialist in neurological disorders.',           3),
(3, 'Dr. Anil Mehta',   'Orthopedics',      'MS Orthopedics', 12, TRUE, 1000, 'Expert in bone and joint surgery.',               4),
(4, 'Dr. Kavita Singh',  'Dermatology',     'MD Dermatology',  8, TRUE,  800, 'Skin care and cosmetic specialist.',              NULL),
(5, 'Dr. Suresh Iyer',   'Pediatrics',      'MD Pediatrics',  20, TRUE,  900, 'Child health and development expert.',            NULL),
(6, 'Dr. Kaveri Nair',   'General Medicine','MBBS, MD',        9, TRUE,  700, 'Experienced in primary care and general medicine.', 9);

SELECT setval('"Doctors_DoctorId_seq"', 6);

-- ── Patients ──────────────────────────────────────────────────
INSERT INTO "Patients" ("PatientId", "Name", "DateOfBirth", "BloodGroup", "ContactNo", "MedicalHistory", "UserId") VALUES
(1, 'Patient One',   '1990-05-15+00', 'B+', '9000000001', 'Hypertension',                                   5),
(2, 'Patient Two',   '1985-08-22+00', 'O+', '9000000002', 'Diabetes Type 2',                                 6),
(3, 'Patient Three', '1978-03-10+00', 'A+', '9000000003', 'Asthma',                                          7),
(4, 'Demo Patient',  '1992-04-15+00', 'B+', '9000000004', 'No known allergies. Mild seasonal asthma.',       8);

SELECT setval('"Patients_PatientId_seq"', 4);

-- ── Appointments ──────────────────────────────────────────────
INSERT INTO "Appointments" ("AppointmentId", "PatientId", "DoctorId", "AppointmentDate", "AppointmentTime", "Status", "Symptoms", "Notes", "CreatedAt") VALUES
(1, 1, 1, '2024-06-10+00', '10:00:00', 'Completed', 'Chest pain',        'Follow up in 2 weeks', '2024-01-01 00:00:00+00'),
(2, 2, 2, '2024-06-12+00', '11:30:00', 'Confirmed', 'Frequent headaches','MRI scheduled',        '2024-01-01 00:00:00+00'),
(3, 3, 3, '2024-06-15+00', '09:00:00', 'Pending',   'Knee pain',         'X-ray required',       '2024-01-01 00:00:00+00'),
(4, 1, 4, '2024-06-18+00', '14:00:00', 'Pending',   'Skin rash',         '',                     '2024-01-01 00:00:00+00');

SELECT setval('"Appointments_AppointmentId_seq"', 4);

-- ── Prescriptions ─────────────────────────────────────────────
INSERT INTO "Prescriptions" ("PrescriptionId", "AppointmentId", "Medication", "Dosage", "Frequency", "Duration", "Instructions", "CreatedAt") VALUES
(1, 1, 'Amlodipine 5mg',  '1 tablet',   'Once daily',       '30 days', 'Take in the morning after breakfast.',       '2024-01-01 00:00:00+00'),
(2, 2, 'Topiramate 50mg', '1 capsule',  'Twice daily',       '14 days', 'Take with plenty of water. Avoid alcohol.',  '2024-01-01 00:00:00+00'),
(3, 3, 'Ibuprofen 400mg', '1 tablet',   'Three times daily', '7 days',  'Take after meals. Rest affected joint.',     '2024-01-01 00:00:00+00');

SELECT setval('"Prescriptions_PrescriptionId_seq"', 3);

-- ── Medical Records ───────────────────────────────────────────
INSERT INTO "MedicalRecords" ("RecordId", "PatientId", "DoctorId", "AppointmentId", "RecordDate", "Diagnosis", "Treatment", "LabResults") VALUES
(1, 1, 1, 1, '2024-06-10+00',
    'Hypertensive Heart Disease',
    'Amlodipine 5mg once daily. Reduce sodium intake. Regular 30-min walks.',
    'ECG: Normal sinus rhythm. BP: 150/90 mmHg. Lipid panel: LDL 140 mg/dL.'),
(2, 2, 2, 2, '2024-06-12+00',
    'Migraine with Aura',
    'Topiramate 50mg twice daily. Avoid bright lights and stress triggers.',
    'Neurological exam: normal reflexes. Visual fields: intact. MRI pending.'),
(3, 3, 3, 3, '2024-06-15+00',
    'Medial Knee Osteoarthritis',
    'Ibuprofen 400mg thrice daily after meals. Physiotherapy twice a week.',
    'X-ray right knee: Grade II osteoarthritis, medial compartment. CRP: 8 mg/L.'),
(4, 4, 6, NULL, '2025-12-20+00',
    'Gastroesophageal Reflux Disease (GERD)',
    'Pantoprazole 40mg before breakfast. Avoid spicy food and caffeine.',
    'Endoscopy: mild esophageal erythema. H. pylori: negative. Biopsy: no dysplasia.');

SELECT setval('"MedicalRecords_RecordId_seq"', 4);

-- ── Payments ──────────────────────────────────────────────────
INSERT INTO "Payments" ("PaymentId", "AppointmentId", "PatientId", "Amount", "Method", "Status", "TransactionId", "PaymentDate") VALUES
(1, 1, 1, 1500.00, 'Card', 'Completed', 'TXN20240610001', '2024-06-10+00'),
(2, 2, 2, 1200.00, 'UPI',  'Pending',   NULL,             NULL),
(3, 3, 3, 1000.00, 'Cash', 'Completed', 'TXN20240615003', '2024-06-15+00');

SELECT setval('"Payments_PaymentId_seq"', 3);

-- =============================================================
--  NOTE: When using EF Core migrations (dotnet ef database update)
--  you do NOT need this file — EF Core generates and applies the
--  schema automatically with seeded data baked in via HasData().
--
--  Use this file only for:
--    - Manual / fresh PostgreSQL setup without EF tooling
--    - Sharing schema with teammates or DBAs
--    - Database review / documentation purposes
-- =============================================================
