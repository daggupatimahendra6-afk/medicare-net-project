using Microsoft.EntityFrameworkCore;
using MedicareIntelligence.Models;

namespace MedicareIntelligence.Data;

public class AppDbContext(DbContextOptions<AppDbContext> options) : DbContext(options)
{
    public DbSet<User>          Users          => Set<User>();
    public DbSet<Patient>       Patients       => Set<Patient>();
    public DbSet<Doctor>        Doctors        => Set<Doctor>();
    public DbSet<Appointment>   Appointments   => Set<Appointment>();
    public DbSet<Prescription>  Prescriptions  => Set<Prescription>();
    public DbSet<MedicalRecord> MedicalRecords => Set<MedicalRecord>();
    public DbSet<Payment>       Payments       => Set<Payment>();
    public DbSet<ChatMessage>   ChatMessages   => Set<ChatMessage>();

    protected override void OnModelCreating(ModelBuilder mb)
    {
        base.OnModelCreating(mb);

        // ── Unique email ──────────────────────────────────────────
        mb.Entity<User>().HasIndex(u => u.Email).IsUnique();

        // ── Patient → User (optional one-to-one) ──────────────────
        mb.Entity<Patient>()
            .HasOne(p => p.User)
            .WithOne(u => u.Patient)
            .HasForeignKey<Patient>(p => p.UserId)
            .OnDelete(DeleteBehavior.SetNull)
            .IsRequired(false);

        // ── Doctor → User (optional one-to-one) ───────────────────
        mb.Entity<Doctor>()
            .HasOne(d => d.User)
            .WithOne(u => u.Doctor)
            .HasForeignKey<Doctor>(d => d.UserId)
            .OnDelete(DeleteBehavior.SetNull)
            .IsRequired(false);

        // ── Appointment → Patient (many-to-one) ───────────────────
        mb.Entity<Appointment>()
            .HasOne(a => a.Patient)
            .WithMany(p => p.Appointments)
            .HasForeignKey(a => a.PatientId)
            .OnDelete(DeleteBehavior.Restrict);

        // ── Appointment → Doctor (many-to-one) ────────────────────
        mb.Entity<Appointment>()
            .HasOne(a => a.Doctor)
            .WithMany(d => d.Appointments)
            .HasForeignKey(a => a.DoctorId)
            .OnDelete(DeleteBehavior.Restrict);

        // ── Prescription → Appointment (one-to-one) ───────────────
        mb.Entity<Prescription>()
            .HasOne(p => p.Appointment)
            .WithOne(a => a.Prescription)
            .HasForeignKey<Prescription>(p => p.AppointmentId)
            .OnDelete(DeleteBehavior.Cascade);

        // ── MedicalRecord → Patient (many-to-one) ─────────────────
        mb.Entity<MedicalRecord>()
            .HasOne(r => r.Patient)
            .WithMany(p => p.MedicalRecords)
            .HasForeignKey(r => r.PatientId)
            .OnDelete(DeleteBehavior.Cascade);

        // ── MedicalRecord → Doctor (many-to-one) ──────────────────
        mb.Entity<MedicalRecord>()
            .HasOne(r => r.Doctor)
            .WithMany(d => d.MedicalRecords)
            .HasForeignKey(r => r.DoctorId)
            .OnDelete(DeleteBehavior.Restrict);

        // ── MedicalRecord → Appointment (optional many-to-one) ────
        mb.Entity<MedicalRecord>()
            .HasOne(r => r.Appointment)
            .WithOne(a => a.MedicalRecord)
            .HasForeignKey<MedicalRecord>(r => r.AppointmentId)
            .OnDelete(DeleteBehavior.SetNull)
            .IsRequired(false);

        // ── Payment → Appointment (one-to-one) ─────────────────────────────────
        mb.Entity<Payment>()
            .HasOne(p => p.Appointment)
            .WithOne(a => a.Payment)
            .HasForeignKey<Payment>(p => p.AppointmentId)
            .OnDelete(DeleteBehavior.Cascade);

        // ── Payment → Patient (many-to-one) ─────────────────────────────────
        mb.Entity<Payment>()
            .HasOne(p => p.Patient)
            .WithMany(p => p.Payments)
            .HasForeignKey(p => p.PatientId)
            .OnDelete(DeleteBehavior.Restrict);

        // ── Decimal precision ─────────────────────────────────────────────────────
        mb.Entity<Payment>().Property(p => p.Amount).HasPrecision(10, 2);
        mb.Entity<Doctor>().Property(d => d.ConsultantFee).HasPrecision(10, 2);

        SeedData(mb);
    }

    private static void SeedData(ModelBuilder mb)
    {
        var t = new DateTime(2024, 1, 1, 0, 0, 0, DateTimeKind.Utc);

        // ── Users ─────────────────────────────────────────────────
        mb.Entity<User>().HasData(
            // ── Legacy hospital users ──────────────────────────────
            new User { UserId = 1, Name = "Admin User",       Email = "admin@hospital.com",  PasswordHash = BCrypt.Net.BCrypt.HashPassword("Admin@123"),   Role = "Admin",   CreatedAt = t },
            new User { UserId = 2, Name = "Dr. Rajesh Kumar", Email = "rajesh@hospital.com", PasswordHash = BCrypt.Net.BCrypt.HashPassword("Doctor@123"),  Role = "Doctor",  CreatedAt = t },
            new User { UserId = 3, Name = "Dr. Priya Sharma", Email = "priya@hospital.com",  PasswordHash = BCrypt.Net.BCrypt.HashPassword("Doctor@123"),  Role = "Doctor",  CreatedAt = t },
            new User { UserId = 4, Name = "Dr. Anil Mehta",   Email = "anil@hospital.com",   PasswordHash = BCrypt.Net.BCrypt.HashPassword("Doctor@123"),  Role = "Doctor",  CreatedAt = t },
            new User { UserId = 5, Name = "Mahendra Patel",   Email = "mahendra@email.com",  PasswordHash = BCrypt.Net.BCrypt.HashPassword("Patient@123"), Role = "Patient", CreatedAt = t },
            new User { UserId = 6, Name = "Sunita Rao",       Email = "sunita@email.com",    PasswordHash = BCrypt.Net.BCrypt.HashPassword("Patient@123"), Role = "Patient", CreatedAt = t },
            new User { UserId = 7, Name = "Ravi Desai",       Email = "ravi@email.com",      PasswordHash = BCrypt.Net.BCrypt.HashPassword("Patient@123"), Role = "Patient", CreatedAt = t },
            // ── Demo accounts (match frontend demo credentials) ────
            new User { UserId = 8,  Name = "Rahul Sharma",  Email = "demo@healthapp.com",   PasswordHash = BCrypt.Net.BCrypt.HashPassword("demo123"),    Role = "Patient", CreatedAt = t },
            new User { UserId = 9,  Name = "Dr. Kaveri Nair", Email = "doctor@healthapp.com", PasswordHash = BCrypt.Net.BCrypt.HashPassword("doctor123"),  Role = "Doctor",  CreatedAt = t },
            new User { UserId = 10, Name = "Srushti",  Email = "admin@healthapp.com",   PasswordHash = BCrypt.Net.BCrypt.HashPassword("admin123"),   Role = "Admin",   CreatedAt = t }
        );

        // ── Doctors ───────────────────────────────────────────────
        mb.Entity<Doctor>().HasData(
            new Doctor { DoctorId = 1, Name = "Dr. Rajesh Kumar", Specialization = "Cardiology",       Qualification = "MD Cardiology",    ExperienceYears = 15, IsAvailable = true, ConsultantFee = 1500, Bio = "Expert in cardiac interventions.",        UserId = 2 },
            new Doctor { DoctorId = 2, Name = "Dr. Priya Sharma", Specialization = "Neurology",        Qualification = "MD Neurology",     ExperienceYears = 10, IsAvailable = true, ConsultantFee = 1200, Bio = "Specialist in neurological disorders.",   UserId = 3 },
            new Doctor { DoctorId = 3, Name = "Dr. Anil Mehta",   Specialization = "Orthopedics",      Qualification = "MS Orthopedics",   ExperienceYears = 12, IsAvailable = true, ConsultantFee = 1000, Bio = "Expert in bone and joint surgery.",       UserId = 4 },
            new Doctor { DoctorId = 4, Name = "Dr. Kavita Singh",  Specialization = "Dermatology",      Qualification = "MD Dermatology",   ExperienceYears = 8,  IsAvailable = true, ConsultantFee = 800,  Bio = "Skin care and cosmetic specialist.",      UserId = null },
            new Doctor { DoctorId = 5, Name = "Dr. Suresh Iyer",   Specialization = "Pediatrics",       Qualification = "MD Pediatrics",    ExperienceYears = 20, IsAvailable = true, ConsultantFee = 900,  Bio = "Child health and development expert.",    UserId = null },
            // Demo doctor account
            new Doctor { DoctorId = 6, Name = "Dr. Kaveri Nair",   Specialization = "General Medicine", Qualification = "MBBS, MD",         ExperienceYears = 9,  IsAvailable = true, ConsultantFee = 700,  Bio = "Experienced in primary care and general medicine.", UserId = 9 }
        );

        // ── Patients ──────────────────────────────────────────────
        mb.Entity<Patient>().HasData(
            new Patient { PatientId = 1, Name = "Mahendra Patel", DateOfBirth = new DateTime(1990, 5, 15, 0, 0, 0, DateTimeKind.Utc), BloodGroup = "B+", ContactNo = "9876543210", MedicalHistory = "Hypertension",         UserId = 5 },
            new Patient { PatientId = 2, Name = "Sunita Rao",     DateOfBirth = new DateTime(1985, 8, 22, 0, 0, 0, DateTimeKind.Utc), BloodGroup = "O+", ContactNo = "9123456789", MedicalHistory = "Diabetes Type 2",       UserId = 6 },
            new Patient { PatientId = 3, Name = "Ravi Desai",     DateOfBirth = new DateTime(1978, 3, 10, 0, 0, 0, DateTimeKind.Utc), BloodGroup = "A+", ContactNo = "9988776655", MedicalHistory = "Asthma",                UserId = 7 },
            // Demo patient (Rahul Sharma)
            new Patient { PatientId = 4, Name = "Rahul Sharma",   DateOfBirth = new DateTime(1992, 4, 15, 0, 0, 0, DateTimeKind.Utc), BloodGroup = "B+", ContactNo = "9876543210", MedicalHistory = "No known allergies. Mild seasonal asthma.", UserId = 8 }
        );

        // ── Appointments ──────────────────────────────────────────
        mb.Entity<Appointment>().HasData(
            new Appointment { AppointmentId = 1, PatientId = 1, DoctorId = 1, AppointmentDate = new DateTime(2024, 6, 10, 0, 0, 0, DateTimeKind.Utc), AppointmentTime = new TimeSpan(10, 0, 0), Status = "Completed", Symptoms = "Chest pain",        Notes = "Follow up in 2 weeks", CreatedAt = t },
            new Appointment { AppointmentId = 2, PatientId = 2, DoctorId = 2, AppointmentDate = new DateTime(2024, 6, 12, 0, 0, 0, DateTimeKind.Utc), AppointmentTime = new TimeSpan(11, 30, 0), Status = "Confirmed", Symptoms = "Frequent headaches", Notes = "MRI scheduled",       CreatedAt = t },
            new Appointment { AppointmentId = 3, PatientId = 3, DoctorId = 3, AppointmentDate = new DateTime(2024, 6, 15, 0, 0, 0, DateTimeKind.Utc), AppointmentTime = new TimeSpan(9,  0, 0), Status = "Pending",   Symptoms = "Knee pain",          Notes = "X-ray required",       CreatedAt = t },
            new Appointment { AppointmentId = 4, PatientId = 1, DoctorId = 4, AppointmentDate = new DateTime(2024, 6, 18, 0, 0, 0, DateTimeKind.Utc), AppointmentTime = new TimeSpan(14, 0, 0), Status = "Pending",   Symptoms = "Skin rash",          Notes = "",                     CreatedAt = t }
        );

        // ── Prescriptions ─────────────────────────────────────────
        mb.Entity<Prescription>().HasData(
            new Prescription { PrescriptionId = 1, AppointmentId = 1, Medication = "Amlodipine 5mg",   Dosage = "1 tablet",   Frequency = "Once daily",       Duration = "30 days", Instructions = "Take in the morning after breakfast.",       CreatedAt = t },
            new Prescription { PrescriptionId = 2, AppointmentId = 2, Medication = "Topiramate 50mg",  Dosage = "1 capsule", Frequency = "Twice daily",       Duration = "14 days", Instructions = "Take with plenty of water. Avoid alcohol.",   CreatedAt = t },
            new Prescription { PrescriptionId = 3, AppointmentId = 3, Medication = "Ibuprofen 400mg",  Dosage = "1 tablet",   Frequency = "Three times daily", Duration = "7 days",  Instructions = "Take after meals. Rest affected joint.",      CreatedAt = t }
        );

        // ── Medical Records ───────────────────────────────────────
        mb.Entity<MedicalRecord>().HasData(
            new MedicalRecord
            {
                RecordId = 1, PatientId = 1, DoctorId = 1, AppointmentId = 1,
                RecordDate = new DateTime(2024, 6, 10, 0, 0, 0, DateTimeKind.Utc),
                Diagnosis  = "Hypertensive Heart Disease",
                Treatment  = "Amlodipine 5mg once daily. Reduce sodium intake. Regular 30-min walks.",
                LabResults = "ECG: Normal sinus rhythm. BP: 150/90 mmHg. Lipid panel: LDL 140 mg/dL."
            },
            new MedicalRecord
            {
                RecordId = 2, PatientId = 2, DoctorId = 2, AppointmentId = 2,
                RecordDate = new DateTime(2024, 6, 12, 0, 0, 0, DateTimeKind.Utc),
                Diagnosis  = "Migraine with Aura",
                Treatment  = "Topiramate 50mg twice daily. Avoid bright lights and stress triggers. MRI brain scheduled.",
                LabResults = "Neurological exam: normal reflexes. Visual fields: intact. MRI pending."
            },
            new MedicalRecord
            {
                RecordId = 3, PatientId = 3, DoctorId = 3, AppointmentId = 3,
                RecordDate = new DateTime(2024, 6, 15, 0, 0, 0, DateTimeKind.Utc),
                Diagnosis  = "Medial Knee Osteoarthritis",
                Treatment  = "Ibuprofen 400mg thrice daily after meals. Physiotherapy twice a week. X-ray shows joint space narrowing.",
                LabResults = "X-ray right knee: Grade II osteoarthritis, medial compartment. CRP: 8 mg/L (elevated)."
            },
            new MedicalRecord
            {
                RecordId = 4, PatientId = 4, DoctorId = 6, AppointmentId = null,
                RecordDate = new DateTime(2025, 12, 20, 0, 0, 0, DateTimeKind.Utc),
                Diagnosis  = "Gastroesophageal Reflux Disease (GERD)",
                Treatment  = "Pantoprazole 40mg before breakfast. Avoid spicy food, caffeine, late meals. Elevate head of bed.",
                LabResults = "Endoscopy: mild esophageal erythema. H. pylori: negative. Biopsy: no dysplasia."
            }
        );

        // ── Payments (with PatientId) ─────────────────────────────────────────
        mb.Entity<Payment>().HasData(
            new Payment { PaymentId = 1, AppointmentId = 1, PatientId = 1, Amount = 1500, Method = "Card",   Status = "Completed", TransactionId = "TXN20240610001", PaymentDate = new DateTime(2024, 6, 10, 0, 0, 0, DateTimeKind.Utc) },
            new Payment { PaymentId = 2, AppointmentId = 2, PatientId = 2, Amount = 1200, Method = "UPI",    Status = "Pending",   TransactionId = null,             PaymentDate = null },
            new Payment { PaymentId = 3, AppointmentId = 3, PatientId = 3, Amount = 1000, Method = "Cash",   Status = "Completed", TransactionId = "TXN20240615003", PaymentDate = new DateTime(2024, 6, 15, 0, 0, 0, DateTimeKind.Utc) }
        );
    }
}
