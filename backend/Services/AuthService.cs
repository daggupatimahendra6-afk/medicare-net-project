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
//  Auth Service
// ══════════════════════════════════════════════════════════════════
public class AuthService(AppDbContext db, IConfiguration config)
{
    public async Task<AuthResponse> RegisterAsync(RegisterRequest req)
    {
        if (await db.Users.AnyAsync(u => u.Email == req.Email.ToLower().Trim()))
            throw new InvalidOperationException("Email already registered.");

        var user = new User
        {
            Name         = req.Name.Trim(),
            Email        = req.Email.ToLower().Trim(),
            PasswordHash = BCrypt.Net.BCrypt.HashPassword(req.Password),
            Role         = req.Role
        };
        db.Users.Add(user);
        await db.SaveChangesAsync();

        if (req.Role == "Patient")
        {
            db.Patients.Add(new Patient 
            { 
                Name = user.Name, 
                UserId = user.UserId,
                ContactNo = req.Phone,
                DateOfBirth = req.Dob,
                BloodGroup = req.BloodGroup ?? "",
                MedicalHistory = req.MedicalHistory
            });
            await db.SaveChangesAsync();
        }
        return BuildToken(user);
    }

    public async Task<AuthResponse> LoginAsync(LoginRequest req)
    {
        var user = await db.Users.FirstOrDefaultAsync(u => u.Email == req.Email.ToLower().Trim())
            ?? throw new UnauthorizedAccessException("Invalid email or password.");
        if (!BCrypt.Net.BCrypt.Verify(req.Password, user.PasswordHash))
            throw new UnauthorizedAccessException("Invalid email or password.");
        return BuildToken(user);
    }

    private AuthResponse BuildToken(User user)
    {
        var key    = new SymmetricSecurityKey(Encoding.UTF8.GetBytes(config["Jwt:Key"]!));
        var creds  = new SigningCredentials(key, SecurityAlgorithms.HmacSha256);
        var expiry = int.TryParse(config["Jwt:ExpiryHours"], out var h) ? h : 24;
        var claims = new[]
        {
            new Claim(ClaimTypes.NameIdentifier, user.UserId.ToString()),
            new Claim(ClaimTypes.Name,           user.Name),
            new Claim(ClaimTypes.Email,          user.Email),
            new Claim(ClaimTypes.Role,           user.Role)
        };
        var token = new JwtSecurityToken(
            issuer: config["Jwt:Issuer"], audience: config["Jwt:Audience"],
            claims: claims, expires: DateTime.UtcNow.AddHours(expiry),
            signingCredentials: creds);
        return new AuthResponse(new JwtSecurityTokenHandler().WriteToken(token),
            user.UserId, user.Name, user.Email, user.Role);
    }
}
