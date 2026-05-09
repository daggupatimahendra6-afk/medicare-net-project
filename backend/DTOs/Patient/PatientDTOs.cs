

namespace MedicareIntelligence.DTOs;

// ── Patients ──────────────────────────────────────────────────────
public record PatientDto(
    int       PatientId,
    int?      UserId,
    string    Name,
    string?   Email,
    string    BloodGroup,
    string?   ContactNo,
    DateTime? DateOfBirth,
    string?   MedicalHistory
);
public record CreatePatientRequest(
    string    Name,
    string    BloodGroup,
    string?   ContactNo,
    DateTime? DateOfBirth,
    string?   MedicalHistory
);
public record UpdatePatientRequest(
    string?   Name,
    string?   BloodGroup,
    string?   ContactNo,
    DateTime? DateOfBirth,
    string?   MedicalHistory
);
