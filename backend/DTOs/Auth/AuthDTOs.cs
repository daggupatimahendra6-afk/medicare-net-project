

namespace MedicareIntelligence.DTOs;

// ── Auth ──────────────────────────────────────────────────────────
public class RegisterRequest
{
    public string Name { get; set; } = string.Empty;
    public string Email { get; set; } = string.Empty;
    public string Password { get; set; } = string.Empty;
    public string Role { get; set; } = "Patient";

    // Patient specific fields
    public string? Phone { get; set; }
    public DateTime? Dob { get; set; }
    public string? BloodGroup { get; set; }
    public string? MedicalHistory { get; set; }
}
public record LoginRequest(string Email, string Password);
public record AuthResponse(
    string Token,
    int    UserId,
    string Name,
    string Email,
    string Role
);
