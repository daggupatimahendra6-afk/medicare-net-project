

namespace MedicareIntelligence.DTOs;

// ── Appointments ──────────────────────────────────────────────────
public record AppointmentDto(
    int      AppointmentId,
    int      PatientId,
    string   PatientName,
    int      DoctorId,
    string   DoctorName,
    string   DoctorSpecialization,
    DateTime AppointmentDate,
    TimeSpan AppointmentTime,
    string?  Symptoms,
    string?  Notes,
    string   Status,
    DateTime CreatedAt
);
public record CreateAppointmentRequest(
    int      PatientId,
    int      DoctorId,
    DateTime AppointmentDate,
    TimeSpan AppointmentTime,
    string?  Symptoms,
    string?  Notes
);
public record UpdateAppointmentRequest(
    DateTime? AppointmentDate,
    TimeSpan? AppointmentTime,
    string?   Status,
    string?   Symptoms,
    string?   Notes
);
