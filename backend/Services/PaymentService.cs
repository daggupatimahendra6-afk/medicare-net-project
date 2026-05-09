using System.IdentityModel.Tokens.Jwt;
using System.Net.Http.Headers;
using System.Security.Claims;
using System.Text;
using System.Text.Json;
using Microsoft.EntityFrameworkCore;
using Microsoft.IdentityModel.Tokens;
using MedicareIntelligence.Data;
using MedicareIntelligence.DTOs;
using MedicareIntelligence.Models;

namespace MedicareIntelligence.Services;

// ══════════════════════════════════════════════════════════════════
//  Payment Service
// ══════════════════════════════════════════════════════════════════
public class PaymentService(AppDbContext db)
{
    private static PaymentDto Map(Payment p) => new(
        p.PaymentId, p.AppointmentId,
        p.Appointment.Patient.Name, p.Appointment.Doctor.Name,
        p.Amount, p.Method, p.Status, p.TransactionId, p.PaymentDate);

    private IQueryable<Payment> Base() =>
        db.Payments
            .Include(p => p.Appointment).ThenInclude(a => a.Patient)
            .Include(p => p.Appointment).ThenInclude(a => a.Doctor);

    public async Task<List<PaymentDto>> GetAllAsync()
        => await Base().OrderByDescending(p => p.PaymentDate).Select(p => Map(p)).ToListAsync();

    public async Task<PaymentDto?> GetByIdAsync(int id)
    {
        var p = await Base().FirstOrDefaultAsync(x => x.PaymentId == id);
        return p is null ? null : Map(p);
    }

    public async Task<PaymentDto?> GetByAppointmentAsync(int apptId)
    {
        var p = await Base().FirstOrDefaultAsync(x => x.AppointmentId == apptId);
        return p is null ? null : Map(p);
    }

    public async Task<PaymentDto> CreateAsync(CreatePaymentRequest req)
    {
        var appt = await db.Appointments.FindAsync(req.AppointmentId);
        if (appt == null) throw new ArgumentException("Appointment not found");

        var p = new Payment
        {
            AppointmentId = req.AppointmentId, 
            PatientId     = appt.PatientId,
            Amount        = req.Amount, 
            Method        = req.Method,
            Status        = "Completed",
            TransactionId = req.TransactionId ?? Guid.NewGuid().ToString("N")[..16].ToUpper(),
            PaymentDate   = DateTime.UtcNow
        };
        db.Payments.Add(p);

        // Update appointment status to confirm payment
        if (appt.Status == "Pending") appt.Status = "Confirmed";

        await db.SaveChangesAsync();
        return (await GetByIdAsync(p.PaymentId))!;
    }

    public async Task<PaymentDto?> UpdateStatusAsync(int id, UpdatePaymentStatusRequest req)
    {
        var p = await db.Payments.FindAsync(id); if (p is null) return null;
        p.Status = req.Status; await db.SaveChangesAsync();
        return await GetByIdAsync(id);
    }
}
