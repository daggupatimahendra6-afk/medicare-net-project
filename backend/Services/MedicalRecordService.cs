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
//  Medical Record Service
// ══════════════════════════════════════════════════════════════════
public class MedicalRecordService(AppDbContext db)
{
    private static MedicalRecordDto Map(MedicalRecord r) => new(
        r.RecordId, r.PatientId, r.Patient.Name,
        r.DoctorId, r.Doctor.Name,
        r.RecordDate, r.Diagnosis, r.Treatment, r.LabResults);

    private IQueryable<MedicalRecord> Base() =>
        db.MedicalRecords.Include(r => r.Patient).Include(r => r.Doctor);

    public async Task<List<MedicalRecordDto>> GetByPatientAsync(int patientId)
        => await Base().Where(r => r.PatientId == patientId)
            .OrderByDescending(r => r.RecordDate).Select(r => Map(r)).ToListAsync();

    public async Task<MedicalRecordDto?> GetByIdAsync(int id)
    {
        var r = await Base().FirstOrDefaultAsync(x => x.RecordId == id);
        return r is null ? null : Map(r);
    }

    public async Task<MedicalRecordDto> CreateAsync(CreateMedicalRecordRequest req)
    {
        var r = new MedicalRecord { PatientId = req.PatientId, DoctorId = req.DoctorId, AppointmentId = req.AppointmentId, Diagnosis = req.Diagnosis, Treatment = req.Treatment, LabResults = req.LabResults };
        db.MedicalRecords.Add(r); await db.SaveChangesAsync();
        return (await GetByIdAsync(r.RecordId))!;
    }

    public async Task<MedicalRecordDto?> UpdateAsync(int id, UpdateMedicalRecordRequest req)
    {
        var r = await db.MedicalRecords.FindAsync(id); if (r is null) return null;
        if (req.Diagnosis  != null)   r.Diagnosis  = req.Diagnosis;
        if (req.Treatment  != null)   r.Treatment  = req.Treatment;
        if (req.LabResults != null)   r.LabResults = req.LabResults;
        if (req.RecordDate.HasValue)  r.RecordDate = req.RecordDate.Value;
        await db.SaveChangesAsync(); return await GetByIdAsync(id);
    }

    public async Task<bool> DeleteAsync(int id)
    {
        var r = await db.MedicalRecords.FindAsync(id); if (r is null) return false;
        db.MedicalRecords.Remove(r); await db.SaveChangesAsync(); return true;
    }
}
