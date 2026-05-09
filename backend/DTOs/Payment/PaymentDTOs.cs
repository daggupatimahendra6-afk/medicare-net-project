

namespace MedicareIntelligence.DTOs;

// ── Payments ──────────────────────────────────────────────────────
public record PaymentDto(
    int      PaymentId,
    int      AppointmentId,
    string   PatientName,
    string   DoctorName,
    decimal  Amount,
    string   Method,
    string   Status,
    string?  TransactionId,
    DateTime? PaymentDate
);
public record CreatePaymentRequest(
    int     AppointmentId,
    decimal Amount,
    string  Method,
    string? TransactionId
);
public record UpdatePaymentStatusRequest(string Status);
