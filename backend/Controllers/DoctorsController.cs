using System.Security.Claims;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using MedicareIntelligence.DTOs;
using MedicareIntelligence.Services;

namespace MedicareIntelligence.Controllers;

// ── Doctors ───────────────────────────────────────────────────────
[ApiController, Route("api/[controller]"), Authorize]
public class DoctorsController(DoctorService svc) : ControllerBase
{
    /// <summary>Get all doctors, optionally filter by specialization</summary>
    [HttpGet, AllowAnonymous]
    public async Task<IActionResult> GetAll([FromQuery] string? specialization)
        => Ok(await svc.GetAllAsync(specialization));

    /// <summary>Get doctor by ID</summary>
    [HttpGet("{id:int}")]
    public async Task<IActionResult> Get(int id)
    {
        var d = await svc.GetByIdAsync(id);
        return d is null ? NotFound(new { error = "Doctor not found." }) : Ok(d);
    }

    /// <summary>Create a new doctor [Admin]</summary>
    [HttpPost, Authorize(Roles = "Admin")]
    public async Task<IActionResult> Create([FromBody] CreateDoctorRequest req)
    {
        var d = await svc.CreateAsync(req);
        return CreatedAtAction(nameof(Get), new { id = d.DoctorId }, d);
    }

    /// <summary>Update a doctor profile [Doctor, Admin]</summary>
    [HttpPut("{id:int}"), Authorize(Roles = "Doctor,Admin")]
    public async Task<IActionResult> Update(int id, [FromBody] UpdateDoctorRequest req)
    {
        var d = await svc.UpdateAsync(id, req);
        return d is null ? NotFound(new { error = "Doctor not found." }) : Ok(d);
    }

    /// <summary>Delete a doctor [Admin]</summary>
    [HttpDelete("{id:int}"), Authorize(Roles = "Admin")]
    public async Task<IActionResult> Delete(int id)
    {
        var ok = await svc.DeleteAsync(id);
        return ok ? NoContent() : NotFound(new { error = "Doctor not found." });
    }
}
