using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace MedicareIntelligence.Models;

// ── User (for authentication) ─────────────────────────────────────
public class User
{
    [Key] public int UserId { get; set; }

    [Required, MaxLength(100)]
    public string Name { get; set; } = string.Empty;

    [Required, MaxLength(150)]
    public string Email { get; set; } = string.Empty;

    [Required]
    public string PasswordHash { get; set; } = string.Empty;

    [MaxLength(20)]
    public string Role { get; set; } = "Patient"; // Admin | Doctor | Patient

    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;

    // Navigation
    public Patient?  Patient { get; set; }
    public Doctor?   Doctor  { get; set; }
}
