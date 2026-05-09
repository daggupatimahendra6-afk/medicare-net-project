using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace MedicareIntelligence.Models;

// ── Prescription ──────────────────────────────────────────────────
public class Prescription
{
    [Key] public int PrescriptionId { get; set; }

    [ForeignKey("Appointment")]
    public int AppointmentId { get; set; }

    [Required, MaxLength(200)]
    public string Medication   { get; set; } = string.Empty;

    [MaxLength(100)]
    public string Dosage    { get; set; } = string.Empty;

    [MaxLength(100)]
    public string Frequency { get; set; } = string.Empty;

    [MaxLength(50)]
    public string Duration  { get; set; } = string.Empty;

    public string? Instructions { get; set; }

    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;

    // Navigation
    public Appointment Appointment { get; set; } = null!;
}
