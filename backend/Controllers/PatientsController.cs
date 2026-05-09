using System.Security.Claims;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using MedicareIntelligence.DTOs;
using MedicareIntelligence.Services;

namespace MedicareIntelligence.Controllers;

// ── Patients ──────────────────────────────────────────────────────
[ApiController, Route("api/[controller]"), Authorize]
public class PatientsController(PatientService svc) : ControllerBase
{
    private int CurrentUserId => int.Parse(User.FindFirstValue(ClaimTypes.NameIdentifier)!);

    /// <summary>Get all patients [Admin, Doctor]</summary>
    [HttpGet, Authorize(Roles = "Admin,Doctor")]
    public async Task<IActionResult> GetAll() => Ok(await svc.GetAllAsync());

    /// <summary>Get patient by ID</summary>
    [HttpGet("{id:int}")]
    public async Task<IActionResult> Get(int id)
    {
        var p = await svc.GetByIdAsync(id);
        return p is null ? NotFound(new { error = "Patient not found." }) : Ok(p);
    }

    /// <summary>Get logged-in patient's own profile</summary>
    [HttpGet("me"), Authorize(Roles = "Patient")]
    public async Task<IActionResult> GetMe()
    {
        var p = await svc.GetByUserIdAsync(CurrentUserId);
        return p is null ? NotFound(new { error = "No patient profile linked to this account." }) : Ok(p);
    }

    /// <summary>Create a new patient record [Admin]</summary>
    [HttpPost, Authorize(Roles = "Admin")]
    public async Task<IActionResult> Create([FromBody] CreatePatientRequest req)
    {
        var p = await svc.CreateAsync(req);
        return CreatedAtAction(nameof(Get), new { id = p.PatientId }, p);
    }

    /// <summary>Update a patient record</summary>
    [HttpPut("{id:int}")]
    public async Task<IActionResult> Update(int id, [FromBody] UpdatePatientRequest req)
    {
        var p = await svc.UpdateAsync(id, req);
        return p is null ? NotFound(new { error = "Patient not found." }) : Ok(p);
    }

    /// <summary>Delete a patient [Admin]</summary>
    [HttpDelete("{id:int}"), Authorize(Roles = "Admin")]
    public async Task<IActionResult> Delete(int id)
    {
        var ok = await svc.DeleteAsync(id);
        return ok ? NoContent() : NotFound(new { error = "Patient not found." });
    }
}
