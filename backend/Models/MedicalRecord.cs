using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace MedicareIntelligence.Models;

// ── Medical Record ────────────────────────────────────────────────
public class MedicalRecord
{
    [Key] public int RecordId { get; set; }

    [ForeignKey("Patient")] public int PatientId { get; set; }
    [ForeignKey("Doctor")]  public int DoctorId  { get; set; }

    [ForeignKey("Appointment")]
    public int? AppointmentId { get; set; }

    public DateTime RecordDate { get; set; } = DateTime.UtcNow;
    public string?  Diagnosis  { get; set; }
    public string?  Treatment  { get; set; }
    public string?  LabResults { get; set; }

    // Navigation
    public Patient     Patient     { get; set; } = null!;
    public Doctor      Doctor      { get; set; } = null!;
    public Appointment? Appointment { get; set; }
}
