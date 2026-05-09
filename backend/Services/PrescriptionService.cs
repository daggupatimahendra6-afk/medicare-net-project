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
//  Prescription Service
// ══════════════════════════════════════════════════════════════════
public class PrescriptionService(AppDbContext db)
{
    private static PrescriptionDto Map(Prescription p) => new(
        p.PrescriptionId, p.AppointmentId,
        p.Appointment.Patient.Name, p.Appointment.Doctor.Name,
        p.Medication, p.Dosage, p.Frequency, p.Duration, p.Instructions, p.CreatedAt);

    private IQueryable<Prescription> Base() =>
        db.Prescriptions
            .Include(p => p.Appointment).ThenInclude(a => a.Patient)
            .Include(p => p.Appointment).ThenInclude(a => a.Doctor);

    public async Task<List<PrescriptionDto>> GetByPatientAsync(int patientId)
        => await Base().Where(p => p.Appointment.PatientId == patientId).Select(p => Map(p)).ToListAsync();

    public async Task<PrescriptionDto?> GetByAppointmentAsync(int apptId)
    {
        var p = await Base().FirstOrDefaultAsync(x => x.AppointmentId == apptId);
        return p is null ? null : Map(p);
    }

    public async Task<PrescriptionDto?> GetByIdAsync(int id)
    {
        var p = await Base().FirstOrDefaultAsync(x => x.PrescriptionId == id);
        return p is null ? null : Map(p);
    }

    public async Task<PrescriptionDto> CreateAsync(CreatePrescriptionRequest req)
    {
        var p = new Prescription { AppointmentId = req.AppointmentId, Medication = req.Medication, Dosage = req.Dosage, Frequency = req.Frequency, Duration = req.Duration, Instructions = req.Instructions };
        db.Prescriptions.Add(p); await db.SaveChangesAsync();
        return (await GetByIdAsync(p.PrescriptionId))!;
    }

    public async Task<PrescriptionDto?> UpdateAsync(int id, UpdatePrescriptionRequest req)
    {
        var p = await db.Prescriptions.FindAsync(id); if (p is null) return null;
        if (req.Medication   != null) p.Medication   = req.Medication;
        if (req.Dosage       != null) p.Dosage       = req.Dosage;
        if (req.Frequency    != null) p.Frequency    = req.Frequency;
        if (req.Duration     != null) p.Duration     = req.Duration;
        if (req.Instructions != null) p.Instructions = req.Instructions;
        await db.SaveChangesAsync(); return await GetByIdAsync(id);
    }

    public async Task<bool> DeleteAsync(int id)
    {
        var p = await db.Prescriptions.FindAsync(id); if (p is null) return false;
        db.Prescriptions.Remove(p); await db.SaveChangesAsync(); return true;
    }
}
