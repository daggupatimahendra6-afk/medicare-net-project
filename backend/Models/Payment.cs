using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace MedicareIntelligence.Models;

// ── Payment ───────────────────────────────────────────────────────
public class Payment
{
    [Key] public int PaymentId { get; set; }

    [ForeignKey("Appointment")]
    public int AppointmentId { get; set; }

    [ForeignKey("Patient")]
    public int PatientId { get; set; }   // ← direct patient link

    [Column(TypeName = "decimal(10,2)")]
    public decimal Amount { get; set; }

    [MaxLength(50)]
    public string Method { get; set; } = string.Empty;   // Cash | Card | UPI | Net Banking | Insurance

    [MaxLength(30)]
    public string Status { get; set; } = "Pending";       // Pending | Completed | Failed | Refunded

    [MaxLength(100)]
    public string? TransactionId { get; set; }

    public DateTime? PaymentDate { get; set; }

    // Navigation
    public Appointment Appointment { get; set; } = null!;
    public Patient     Patient     { get; set; } = null!;
}
