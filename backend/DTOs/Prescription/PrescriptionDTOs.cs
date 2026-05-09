

namespace MedicareIntelligence.DTOs;

// ── Prescriptions ─────────────────────────────────────────────────
public record PrescriptionDto(
    int     PrescriptionId,
    int     AppointmentId,
    string  PatientName,
    string  DoctorName,
    string  Medication,
    string  Dosage,
    string  Frequency,
    string  Duration,
    string? Instructions,
    DateTime CreatedAt
);
public record CreatePrescriptionRequest(
    int     AppointmentId,
    string  Medication,
    string  Dosage,
    string  Frequency,
    string  Duration,
    string? Instructions
);
public record UpdatePrescriptionRequest(
    string? Medication,
    string? Dosage,
    string? Frequency,
    string? Duration,
    string? Instructions
);
