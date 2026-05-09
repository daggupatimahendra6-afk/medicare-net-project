using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace MedicareIntelligence.Models;

// ── Doctor ────────────────────────────────────────────────────────
public class Doctor
{
    [Key] public int DoctorId { get; set; }

    [Required, MaxLength(100)]
    public string Name { get; set; } = string.Empty;

    [MaxLength(100)]
    public string Specialization { get; set; } = string.Empty;

    [MaxLength(100)]
    public string Qualification { get; set; } = string.Empty;

    public int  ExperienceYears { get; set; }
    public bool IsAvailable     { get; set; } = true;

    [Column(TypeName = "decimal(10,2)")]
    public decimal ConsultantFee { get; set; }

    public string? Bio { get; set; }

    // FK to User (optional)
    [ForeignKey("User")]
    public int? UserId { get; set; }
    public User? User  { get; set; }

    // Navigation
    public ICollection<Appointment>   Appointments   { get; set; } = [];
    public ICollection<MedicalRecord> MedicalRecords { get; set; } = [];
}
