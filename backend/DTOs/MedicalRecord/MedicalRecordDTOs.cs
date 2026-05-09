

namespace MedicareIntelligence.DTOs;

// ── Medical Records ───────────────────────────────────────────────
public record MedicalRecordDto(
    int      RecordId,
    int      PatientId,
    string   PatientName,
    int      DoctorId,
    string   DoctorName,
    DateTime RecordDate,
    string?  Diagnosis,
    string?  Treatment,
    string?  LabResults
);
public record CreateMedicalRecordRequest(
    int     PatientId,
    int     DoctorId,
    int?    AppointmentId,
    string? Diagnosis,
    string? Treatment,
    string? LabResults
);
public record UpdateMedicalRecordRequest(
    string?   Diagnosis,
    string?   Treatment,
    string?   LabResults,
    DateTime? RecordDate
);
