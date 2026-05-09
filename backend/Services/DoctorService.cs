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
//  Doctor Service
// ══════════════════════════════════════════════════════════════════
public class DoctorService(AppDbContext db)
{
    private static DoctorDto Map(Doctor d) => new(
        d.DoctorId, d.UserId, d.Name, d.User?.Email,
        d.Specialization, d.Qualification, d.Bio, d.ExperienceYears, d.IsAvailable, d.ConsultantFee);

    public async Task<List<DoctorDto>> GetAllAsync(string? specialization = null)
    {
        var q = db.Doctors.Include(d => d.User).AsQueryable();
        if (!string.IsNullOrWhiteSpace(specialization))
            q = q.Where(d => d.Specialization.ToLower().Contains(specialization.ToLower()));
        return await q.Select(d => Map(d)).ToListAsync();
    }

    public async Task<DoctorDto?> GetByIdAsync(int id)
    {
        var d = await db.Doctors.Include(d => d.User).FirstOrDefaultAsync(x => x.DoctorId == id);
        return d is null ? null : Map(d);
    }

    public async Task<DoctorDto?> GetByUserIdAsync(int userId)
    {
        var d = await db.Doctors.Include(d => d.User).FirstOrDefaultAsync(x => x.UserId == userId);
        return d is null ? null : Map(d);
    }

    public async Task<DoctorDto> CreateAsync(CreateDoctorRequest req)
    {
        var d = new Doctor { Name = req.Name, Specialization = req.Specialization, Qualification = req.Qualification, ExperienceYears = req.ExperienceYears, ConsultantFee = req.ConsultantFee, Bio = req.Bio, IsAvailable = req.IsAvailable };
        db.Doctors.Add(d); await db.SaveChangesAsync(); return Map(d);
    }

    public async Task<DoctorDto?> UpdateAsync(int id, UpdateDoctorRequest req)
    {
        var d = await db.Doctors.FindAsync(id); if (d is null) return null;
        if (req.Name           != null) d.Name           = req.Name;
        if (req.Specialization != null) d.Specialization = req.Specialization;
        if (req.Qualification  != null) d.Qualification  = req.Qualification;
        if (req.Bio            != null) d.Bio            = req.Bio;
        if (req.ExperienceYears.HasValue) d.ExperienceYears = req.ExperienceYears.Value;
        if (req.IsAvailable.HasValue)     d.IsAvailable     = req.IsAvailable.Value;
        if (req.ConsultantFee.HasValue)   d.ConsultantFee   = req.ConsultantFee.Value;
        await db.SaveChangesAsync(); return await GetByIdAsync(id);
    }

    public async Task<bool> DeleteAsync(int id)
    {
        var d = await db.Doctors.FindAsync(id); if (d is null) return false;
        db.Doctors.Remove(d); await db.SaveChangesAsync(); return true;
    }
}
