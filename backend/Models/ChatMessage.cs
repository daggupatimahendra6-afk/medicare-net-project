using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace MedicareIntelligence.Models;

// ── ChatMessage ───────────────────────────────────────────────────
public class ChatMessage
{
    [Key] public int MessageId { get; set; }

    public int UserId { get; set; }

    [MaxLength(20)]
    public string Role { get; set; } = "user";  // user | assistant

    [Required]
    public string Message { get; set; } = string.Empty;

    [MaxLength(32)]
    public string SessionId { get; set; } = string.Empty;

    public DateTime Timestamp { get; set; } = DateTime.UtcNow;

    // Navigation
    [ForeignKey("UserId")]
    public User? User { get; set; }
}
