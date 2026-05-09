using System.Security.Claims;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using MedicareIntelligence.DTOs;
using MedicareIntelligence.Services;

namespace MedicareIntelligence.Controllers;

// ── Auth ──────────────────────────────────────────────────────────
[ApiController, Route("api/[controller]")]
public class AuthController(AuthService auth) : ControllerBase
{
    /// <summary>Register a new user (Patient/Doctor/Admin)</summary>
    [HttpPost("register")]
    public async Task<IActionResult> Register([FromBody] RegisterRequest req)
    {
        try   { return Ok(await auth.RegisterAsync(req)); }
        catch (InvalidOperationException ex) { return Conflict(new { error = ex.Message }); }
    }

    /// <summary>Login and receive a JWT token</summary>
    [HttpPost("login")]
    public async Task<IActionResult> Login([FromBody] LoginRequest req)
    {
        try   { return Ok(await auth.LoginAsync(req)); }
        catch (UnauthorizedAccessException ex) { return Unauthorized(new { error = ex.Message }); }
    }
}
