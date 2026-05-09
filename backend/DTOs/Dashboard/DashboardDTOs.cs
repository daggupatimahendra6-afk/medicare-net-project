

namespace MedicareIntelligence.DTOs;

// ── Dashboard ─────────────────────────────────────────────────────
public record DashboardStats(
    int     TotalPatients,
    int     TotalDoctors,
    int     TotalAppointments,
    int     PendingAppointments,
    int     CompletedAppointments,
    decimal TotalRevenue
);
