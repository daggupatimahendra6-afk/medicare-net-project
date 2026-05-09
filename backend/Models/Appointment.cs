using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace MedicareIntelligence.Models;

// ── Appointment ───────────────────────────────────────────────────
public class Appointment
{
    [Key] public int AppointmentId { get; set; }

    [ForeignKey("Patient")] public int PatientId { get; set; }
    [ForeignKey("Doctor")]  public int DoctorId  { get; set; }

    public DateTime AppointmentDate { get; set; }
    public TimeSpan AppointmentTime { get; set; }

    [MaxLength(30)]
    public string Status { get; set; } = "Pending"; // Pending | Confirmed | Completed | Cancelled

    public string? Symptoms { get; set; }
    public string? Notes    { get; set; }

    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;

    // Navigation
    public Patient      Patient      { get; set; } = null!;
    public Doctor       Doctor       { get; set; } = null!;
    public Prescription? Prescription { get; set; }
    public MedicalRecord? MedicalRecord { get; set; }
    public Payment?     Payment      { get; set; }
}
