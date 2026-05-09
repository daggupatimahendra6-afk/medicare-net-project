

namespace MedicareIntelligence.DTOs;

// ── Doctors ───────────────────────────────────────────────────────
public record DoctorDto(
    int     DoctorId,
    int?    UserId,
    string  Name,
    string? Email,
    string  Specialization,
    string  Qualification,
    string? Bio,
    int     ExperienceYears,
    bool    IsAvailable,
    decimal ConsultantFee
);
public record CreateDoctorRequest(
    string  Name,
    string  Specialization,
    string  Qualification,
    int     ExperienceYears,
    decimal ConsultantFee,
    string? Bio,
    bool    IsAvailable = true
);
public record UpdateDoctorRequest(
    string?  Name,
    string?  Specialization,
    string?  Qualification,
    string?  Bio,
    int?     ExperienceYears,
    bool?    IsAvailable,
    decimal? ConsultantFee
);
