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
//  Appointment Service
// ══════════════════════════════════════════════════════════════════
public class AppointmentService(AppDbContext db)
{
    private static AppointmentDto Map(Appointment a) => new(
        a.AppointmentId, a.PatientId, a.Patient.Name,
        a.DoctorId, a.Doctor.Name, a.Doctor.Specialization,
        a.AppointmentDate, a.AppointmentTime, a.Symptoms, a.Notes, a.Status, a.CreatedAt);

    private IQueryable<Appointment> Base() =>
        db.Appointments.Include(a => a.Patient).Include(a => a.Doctor);

    public async Task<List<AppointmentDto>> GetAllAsync(int? patientId, int? doctorId, string? status)
    {
        var q = Base().AsQueryable();
        if (patientId.HasValue) q = q.Where(a => a.PatientId == patientId.Value);
        if (doctorId.HasValue)  q = q.Where(a => a.DoctorId  == doctorId.Value);
        if (!string.IsNullOrEmpty(status)) q = q.Where(a => a.Status == status);
        return await q.OrderByDescending(a => a.AppointmentDate).Select(a => Map(a)).ToListAsync();
    }

    public async Task<AppointmentDto?> GetByIdAsync(int id)
    {
        var a = await Base().FirstOrDefaultAsync(x => x.AppointmentId == id);
        return a is null ? null : Map(a);
    }

    public async Task<AppointmentDto> CreateAsync(CreateAppointmentRequest req)
    {
        var a = new Appointment
        {
            PatientId = req.PatientId, DoctorId = req.DoctorId,
            AppointmentDate = req.AppointmentDate, AppointmentTime = req.AppointmentTime,
            Symptoms = req.Symptoms, Notes = req.Notes
        };
        db.Appointments.Add(a); await db.SaveChangesAsync();
        return (await GetByIdAsync(a.AppointmentId))!;
    }

    public async Task<AppointmentDto?> UpdateAsync(int id, UpdateAppointmentRequest req)
    {
        var a = await db.Appointments.FindAsync(id); if (a is null) return null;
        if (req.AppointmentDate.HasValue) a.AppointmentDate = req.AppointmentDate.Value;
        if (req.AppointmentTime.HasValue) a.AppointmentTime = req.AppointmentTime.Value;
        if (req.Status   != null) a.Status   = req.Status;
        if (req.Symptoms != null) a.Symptoms = req.Symptoms;
        if (req.Notes    != null) a.Notes    = req.Notes;
        await db.SaveChangesAsync(); return await GetByIdAsync(id);
    }

    public async Task<bool> DeleteAsync(int id)
    {
        var a = await db.Appointments.FindAsync(id); if (a is null) return false;
        db.Appointments.Remove(a); await db.SaveChangesAsync(); return true;
    }
}
