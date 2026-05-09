using System.Security.Claims;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using MedicareIntelligence.DTOs;
using MedicareIntelligence.Services;

namespace MedicareIntelligence.Controllers;

// ── Appointments ──────────────────────────────────────────────────
[ApiController, Route("api/[controller]"), Authorize]
public class AppointmentsController(AppointmentService svc) : ControllerBase
{
    /// <summary>Get appointments — filtered by optional query params</summary>
    [HttpGet]
    public async Task<IActionResult> GetAll(
        [FromQuery] int? patientId,
        [FromQuery] int? doctorId,
        [FromQuery] string? status)
        => Ok(await svc.GetAllAsync(patientId, doctorId, status));

    /// <summary>Get appointment by ID</summary>
    [HttpGet("{id:int}")]
    public async Task<IActionResult> Get(int id)
    {
        var a = await svc.GetByIdAsync(id);
        return a is null ? NotFound(new { error = "Appointment not found." }) : Ok(a);
    }

    /// <summary>Book a new appointment [Admin, Patient, Doctor]</summary>
    [HttpPost]
    public async Task<IActionResult> Create([FromBody] CreateAppointmentRequest req)
    {
        try
        {
            var a = await svc.CreateAsync(req);
            return CreatedAtAction(nameof(Get), new { id = a.AppointmentId }, a);
        }
        catch (Exception ex) { return BadRequest(new { error = ex.Message }); }
    }

    /// <summary>Update appointment (date/time/status/notes) [Doctor, Admin]</summary>
    [HttpPut("{id:int}"), Authorize(Roles = "Doctor,Admin")]
    public async Task<IActionResult> Update(int id, [FromBody] UpdateAppointmentRequest req)
    {
        var a = await svc.UpdateAsync(id, req);
        return a is null ? NotFound(new { error = "Appointment not found." }) : Ok(a);
    }

    /// <summary>Cancel / delete appointment [Admin]</summary>
    [HttpDelete("{id:int}"), Authorize(Roles = "Admin")]
    public async Task<IActionResult> Delete(int id)
    {
        var ok = await svc.DeleteAsync(id);
        return ok ? NoContent() : NotFound(new { error = "Appointment not found." });
    }
}
