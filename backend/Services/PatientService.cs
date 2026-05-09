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
//  Patient Service
// ══════════════════════════════════════════════════════════════════
public class PatientService(AppDbContext db)
{
    private static PatientDto Map(Patient p) => new(
        p.PatientId, p.UserId, p.Name, p.User?.Email,
        p.BloodGroup, p.ContactNo, p.DateOfBirth, p.MedicalHistory);

    public async Task<List<PatientDto>> GetAllAsync()
        => await db.Patients.Include(p => p.User).Select(p => Map(p)).ToListAsync();

    public async Task<PatientDto?> GetByIdAsync(int id)
    {
        var p = await db.Patients.Include(p => p.User).FirstOrDefaultAsync(x => x.PatientId == id);
        return p is null ? null : Map(p);
    }

    public async Task<PatientDto?> GetByUserIdAsync(int userId)
    {
        var p = await db.Patients.Include(p => p.User).FirstOrDefaultAsync(x => x.UserId == userId);
        return p is null ? null : Map(p);
    }

    public async Task<PatientDto> CreateAsync(CreatePatientRequest req)
    {
        var p = new Patient { Name = req.Name, BloodGroup = req.BloodGroup, ContactNo = req.ContactNo, DateOfBirth = req.DateOfBirth, MedicalHistory = req.MedicalHistory };
        db.Patients.Add(p); await db.SaveChangesAsync(); return Map(p);
    }

    public async Task<PatientDto?> UpdateAsync(int id, UpdatePatientRequest req)
    {
        var p = await db.Patients.FindAsync(id); if (p is null) return null;
        if (req.Name           != null) p.Name           = req.Name;
        if (req.BloodGroup     != null) p.BloodGroup     = req.BloodGroup;
        if (req.ContactNo      != null) p.ContactNo      = req.ContactNo;
        if (req.DateOfBirth.HasValue)   p.DateOfBirth    = req.DateOfBirth;
        if (req.MedicalHistory != null) p.MedicalHistory = req.MedicalHistory;
        await db.SaveChangesAsync(); return await GetByIdAsync(id);
    }

    public async Task<bool> DeleteAsync(int id)
    {
        var p = await db.Patients.FindAsync(id); if (p is null) return false;
        db.Patients.Remove(p); await db.SaveChangesAsync(); return true;
    }
}
