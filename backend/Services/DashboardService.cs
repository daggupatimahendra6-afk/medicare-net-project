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
//  Dashboard Service
// ══════════════════════════════════════════════════════════════════
public class DashboardService(AppDbContext db)
{
    public async Task<DashboardStats> GetStatsAsync() => new(
        await db.Patients.CountAsync(),
        await db.Doctors.CountAsync(),
        await db.Appointments.CountAsync(),
        await db.Appointments.CountAsync(a => a.Status == "Pending"),
        await db.Appointments.CountAsync(a => a.Status == "Completed"),
        await db.Payments.Where(p => p.Status == "Completed").SumAsync(p => p.Amount));
}
