using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace MedicareIntelligence.Models;

// ── Patient ───────────────────────────────────────────────────────
public class Patient
{
    [Key] public int PatientId { get; set; }

    [Required, MaxLength(100)]
    public string Name { get; set; } = string.Empty;

    public DateTime? DateOfBirth    { get; set; }

    [MaxLength(5)]
    public string BloodGroup { get; set; } = string.Empty;

    [MaxLength(20)]
    public string? ContactNo     { get; set; }

    public string? MedicalHistory { get; set; }

    // FK to User (optional – walk-in patients won't have a user)
    [ForeignKey("User")]
    public int? UserId { get; set; }
    public User? User  { get; set; }

    // Navigation
    public ICollection<Appointment>   Appointments   { get; set; } = [];
    public ICollection<MedicalRecord> MedicalRecords { get; set; } = [];
    public ICollection<Payment>       Payments       { get; set; } = [];
}
